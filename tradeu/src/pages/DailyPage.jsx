import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Lesson from '../components/Lesson'
import ToolReward from '../components/ToolReward'
import RankCard from '../components/RankCard'
import EmailSignup, { loadSubscribed } from '../components/EmailSignup'
import { addXp, dailyXp } from '../lib/ranks'
import { shareText } from '../components/DailyCard'
import { dailyLesson, dailyToolKey } from '../lessons/daily'
import { earnTool, STREAK_MILESTONES } from '../lib/toolbox'
import { trackCustom } from '../lib/pixel'
import {
  loadBolts,
  loadXp,
  saveBolts,
  loadDailyResult,
  saveDailyResult,
  loadRoomsSeen,
  loadStreakStatus,
  recordPlaySession,
  todayKey,
} from '../lib/progress'

// The ad landing page for the daily-drop test: today's room opens
// straight away, and the ask comes after it, not before: "Tomorrow's
// room drops in the morning. Want it in your inbox?" Players who
// already played today, or already signed up, skip what they've done.
//
// Pixel events, in funnel order:
//   DailyLanding        page opened ({number, returning, via})
//   DailyStart          room shown
//   DailyPlayed         first violation found on their own (optimize ads for this)
//   DailyComplete       room cleared ({correct, total})
//   DailySignupShown    the email ask appeared
//   DailySignup         email sent (plus Meta's standard Lead)
//   DailyShare          shared the result ({method})
export default function DailyPage() {
  const [today] = useState(() => todayKey())
  // Read before the room mounts (it counts itself as seen). A first-time
  // player gets the guide ring; regulars don't need it.
  const [returning] = useState(() => loadRoomsSeen() > 0)
  const [daily] = useState(() => dailyLesson(today, { guided: !returning }))
  const [result, setResult] = useState(() => loadDailyResult(today))
  const [phase, setPhase] = useState(() => (loadDailyResult(today) ? 'after' : 'play')) // play | after
  const [subscribed, setSubscribed] = useState(() => loadSubscribed())
  const [rewards, setRewards] = useState([])
  const [xp, setXp] = useState(() => loadXp())
  const [promotedTo, setPromotedTo] = useState(null)
  const [bolts, setBolts] = useState(() => loadBolts())
  const [boltPulse, setBoltPulse] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)
  const [streakDays, setStreakDays] = useState(() => loadStreakStatus().days)

  useEffect(() => {
    // `via: 'email'` marks a player coming back from the morning email:
    // the day-2 / day-7 return rate this test is about.
    const via = new URLSearchParams(window.location.search).get('utm_source') ?? ''
    trackCustom('DailyLanding', { number: daily.number, returning, via })
  }, [daily.number, returning])

  useEffect(() => {
    if (phase === 'after' && !subscribed) trackCustom('DailySignupShown', { number: daily.number })
    // only when the ask first appears
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  function handleComplete(_lessonId, score) {
    if (!result) {
      saveDailyResult(today, score)
      setResult(score)
      const award = addXp(dailyXp(daily.questions.length, score))
      setXp(award.xp)
      if (award.promotedTo) {
        setPromotedTo(award.promotedTo)
        trackCustom('RankUp', { rank: award.promotedTo.title })
      }
    }
    recordPlaySession()
    const status = loadStreakStatus()
    setStreakDays(status.days)
    STREAK_MILESTONES.filter((m) => status.days >= m).forEach((m) => earnTool(`streak:${m}`))
    trackCustom('DailyComplete', { number: daily.number, correct: score.correct, total: score.total })
  }

  function handleRoomCleared(question) {
    const earned = earnTool(dailyToolKey(today, daily, question))
    if (earned) {
      setRewards((prev) => [...prev, earned])
      trackCustom('ToolEarned', { tool: earned.tool.id, count: earned.count })
    }
    return earned
  }

  function handleFind(index, found, _total, revealed) {
    if (index === 0 && found === 1 && !revealed) trackCustom('DailyPlayed', { number: daily.number })
  }

  function handleEarnBolt() {
    setBolts((prev) => {
      const next = prev + 1
      saveBolts(next)
      return next
    })
    setBoltPulse((p) => p + 1)
  }

  const frame = (children) => (
    <div className="min-h-screen w-full flex justify-center md:py-8 md:px-4" style={{ background: 'var(--frame)' }}>
      <div
        className="relative w-full max-w-[430px] min-h-screen md:min-h-0 flex flex-col overflow-x-clip md:overflow-hidden md:rounded-[2.5rem] md:shadow-2xl md:border"
        style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
      >
        {children}
      </div>
    </div>
  )

  if (phase === 'play') {
    return frame(
      <Lesson
        key={`daily-${today}`}
        lesson={daily}
        showExit={false}
        autoExitMs={1800}
        onExit={() => setPhase('after')}
        onComplete={handleComplete}
        onStart={() => trackCustom('DailyStart', { number: daily.number })}
        onFind={handleFind}
        onRoomCleared={handleRoomCleared}
        bolts={bolts}
        boltPulse={boltPulse}
        onEarnBolt={handleEarnBolt}
        streak={streak}
        bestStreak={bestStreak}
        onStreakChange={(next) => {
          setStreak(next)
          setBestStreak((b) => Math.max(b, next))
        }}
        onStreakReset={() => setStreak(0)}
      />,
    )
  }

  return frame(
    <div className="flex flex-col gap-4 px-5 py-8">
      <p className="text-[11px] font-bold uppercase tracking-wide" style={{ color: 'var(--ink-3)' }}>
        {daily.inspectionDay ? '⭐ ' : ''}
        {daily.title}
      </p>
      <h1 className="text-2xl font-semibold" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
        {result?.correct === result?.total
          ? `You found ${result?.total === 2 ? 'both' : `all ${result?.total}`} violations! ⚡`
          : `You found ${result?.correct ?? 0} of ${result?.total ?? 0} on your own.`}
      </h1>
      {streakDays > 0 && (
        <p className="text-sm font-bold" style={{ color: 'var(--yellow-bright)' }}>
          🔥 {streakDays}-day streak
        </p>
      )}

      {subscribed ? (
        <SeeYouTomorrow />
      ) : (
        <EmailSignup
          heading="⚡ A new room drops every morning."
          body="Want tomorrow's in your inbox? A 2-minute puzzle a day, and your streak keeps going."
          button="Send me tomorrow's room"
          lead={{ source: 'daily-signup', daily: daily.number, score: result ? `${result.correct}/${result.total}` : '' }}
          list="daily"
          event="DailySignup"
          eventParams={{ number: daily.number }}
          onSubscribed={() => setSubscribed(true)}
        />
      )}

      {rewards.map((r) => (
        <ToolReward key={r.tool.id} reward={r} />
      ))}
      <RankCard xp={xp} promotedTo={promotedTo} className="" />

      {result && <ShareButton number={daily.number} title={daily.title} result={result} streakDays={streakDays} />}

      <Link
        to="/learn?utm_source=daily"
        className="rounded-xl py-3 text-center text-sm font-bold"
        style={{ color: 'var(--ink)', border: '2px solid var(--ink)' }}
      >
        Can't wait? Learn electricity in 30 lessons →
      </Link>
    </div>,
  )
}

function SeeYouTomorrow() {
  return (
    <div className="rounded-2xl p-4" style={{ background: 'var(--surface)', border: '1px solid var(--yellow)' }}>
      <p className="text-base font-bold mb-1">🎉 You're in!</p>
      <p className="text-sm" style={{ color: 'var(--ink-2)' }}>
        Tomorrow's room lands in your inbox in the morning. Keep your streak going!
      </p>
    </div>
  )
}

function ShareButton({ number, title, result, streakDays }) {
  const [copied, setCopied] = useState(false)
  async function handleShare() {
    const text = shareText({ number, title, result, streakDays })
    try {
      if (navigator.share) {
        await navigator.share({ text })
        trackCustom('DailyShare', { number, method: 'native' })
        return
      }
      await navigator.clipboard.writeText(text)
      setCopied(true)
      trackCustom('DailyShare', { number, method: 'clipboard' })
    } catch {
      // share sheet dismissed, or clipboard blocked
    }
  }
  return (
    <button
      type="button"
      onClick={handleShare}
      className="w-full rounded-xl py-3 text-sm font-bold"
      style={{ background: 'transparent', color: 'var(--ink)', border: '2px solid var(--ink)' }}
    >
      {copied ? 'Copied! Paste it anywhere' : 'Share my result'}
    </button>
  )
}
