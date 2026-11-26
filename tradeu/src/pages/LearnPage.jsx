import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Lesson from '../components/Lesson'
import ToolReward from '../components/ToolReward'
import RankCard from '../components/RankCard'
import EmailSignup, { loadSubscribed } from '../components/EmailSignup'
import { PATH_LENGTH, PATH_READY, loadPath, pathDay, savePath, shiftDate, unlockedDay } from '../lessons/path'
import { earnTool, STREAK_MILESTONES } from '../lib/toolbox'
import { addXp, dailyXp } from '../lib/ranks'
import { trackCustom } from '../lib/pixel'
import { loadBolts, saveBolts, loadXp, loadStreakStatus, recordPlaySession, todayKey } from '../lib/progress'

// "30 Days of Electricity" (/learn), the ad landing page for the drip
// course. A new visitor lands straight in Day 1, with no home screen in
// front of the game. After each day: "Day N+1 unlocks tomorrow, want it
// by email?" The morning email links back with ?day=N, which also
// rebuilds the path on a device that hasn't seen it.
//
// Pixel events:
//   PathLanding       page opened ({day, via, returning})
//   PathDayStart      a day's lesson opened ({day})
//   PathPlayed        Day 1's first violation found on their own (optimize ads for this)
//   PathDayComplete   a day finished ({day, correct, total})
//   PathSignupShown   the email ask appeared ({day})
//   PathSignup        email sent ({day}, plus Meta's standard Lead)
//   PathFinished      Day 30 done

// Where this visit starts: the stored path, or a new one. A ?day=N link
// on a fresh device backdates the start so day N is today's.
function initialPath(today) {
  const stored = loadPath()
  if (stored) return { path: stored, fresh: false }
  const linked = Number(new URLSearchParams(window.location.search).get('day'))
  const offset = Number.isInteger(linked) && linked > 1 && linked <= PATH_LENGTH ? linked - 1 : 0
  const path = { start: shiftDate(today, -offset), done: [] }
  savePath(path)
  return { path, fresh: true }
}

export default function LearnPage() {
  const [today] = useState(() => todayKey())
  const [init] = useState(() => initialPath(today))
  const [path, setPath] = useState(init.path)
  const unlocked = unlockedDay(path.start, today)
  const nextDay = firstOpenDay(path, unlocked)

  // First visit, or arriving from an email: straight into the lesson.
  const [playing, setPlaying] = useState(() => {
    const linked = Number(new URLSearchParams(window.location.search).get('day'))
    if (linked >= 1 && linked <= unlocked && !init.path.done.includes(linked) && pathDay(linked)) return linked
    return init.fresh && pathDay(1) ? 1 : null
  })
  // Set when the lesson's last item is done; shown once Lesson exits
  // its own complete screen.
  const [pending, setPending] = useState(null)
  const [finished, setFinished] = useState(null) // { day, score, promotedTo, streakDays }
  const [subscribed, setSubscribed] = useState(() => loadSubscribed())
  const [bolts, setBolts] = useState(() => loadBolts())
  const [boltPulse, setBoltPulse] = useState(0)
  const [combo, setCombo] = useState(0)
  const [bestCombo, setBestCombo] = useState(0)
  const [xp, setXp] = useState(() => loadXp())
  const [rewards, setRewards] = useState([])

  useEffect(() => {
    const via = new URLSearchParams(window.location.search).get('utm_source') ?? ''
    trackCustom('PathLanding', { day: unlocked, via, returning: !init.fresh })
    // once per page load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (finished && !subscribed) trackCustom('PathSignupShown', { day: finished.day })
    // only when a finish screen first appears
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished])

  function start(day) {
    setRewards([])
    setPending(null)
    setFinished(null)
    setPlaying(day)
  }

  useEffect(() => {
    if (playing) trackCustom('PathDayStart', { day: playing })
  }, [playing])

  function handleComplete(_id, score) {
    const day = playing
    let promotedTo = null
    if (!path.done.includes(day)) {
      const next = { ...path, done: [...path.done, day] }
      savePath(next)
      setPath(next)
      const award = addXp(dailyXp(1, score))
      setXp(award.xp)
      promotedTo = award.promotedTo
      if (promotedTo) trackCustom('RankUp', { rank: promotedTo.title })
    }
    recordPlaySession()
    const status = loadStreakStatus()
    STREAK_MILESTONES.filter((m) => status.days >= m).forEach((m) => earnTool(`streak:${m}`))
    trackCustom('PathDayComplete', { day, correct: score.correct, total: score.total })
    if (day === PATH_LENGTH) trackCustom('PathFinished', { correct: score.correct, total: score.total })
    setPending({ day, score, promotedTo, streakDays: status.days })
  }

  // Rooms earn their tool when cleared; quiz days get theirs on finish.
  function earnDayTool() {
    const earned = earnTool(`path:${playing}`)
    if (earned) {
      setRewards((prev) => [...prev, earned])
      trackCustom('ToolEarned', { tool: earned.tool.id, count: earned.count })
    }
    return earned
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

  if (playing && !finished) {
    const lesson = pathDay(playing)
    const isRoomDay = lesson.questions.some((q) => q.type === 'inspect')
    return frame(
      <Lesson
        key={lesson.id}
        lesson={lesson}
        showExit={!init.fresh || playing !== 1}
        autoExitMs={1800}
        onExit={() => {
          if (!pending) {
            setPlaying(null) // left mid-lesson
            return
          }
          // Quiz days have no room to clear, so the tool comes at the end.
          if (!isRoomDay) earnDayTool()
          setFinished(pending)
        }}
        onComplete={handleComplete}
        onFind={(index, found, _total, revealed) => {
          if (playing === 1 && index === 0 && found === 1 && !revealed) trackCustom('PathPlayed', { day: 1 })
        }}
        onRoomCleared={isRoomDay ? earnDayTool : undefined}
        bolts={bolts}
        boltPulse={boltPulse}
        onEarnBolt={handleEarnBolt}
        streak={combo}
        bestStreak={bestCombo}
        onStreakChange={(n) => {
          setCombo(n)
          setBestCombo((b) => Math.max(b, n))
        }}
        onStreakReset={() => setCombo(0)}
      />,
    )
  }

  if (finished) {
    const { day, score, promotedTo, streakDays } = finished
    const tomorrow = day + 1 <= PATH_LENGTH ? pathDay(day + 1) : null
    const nextTitle = tomorrow?.shortTitle
    return frame(
      <div className="flex flex-col gap-4 px-5 py-8">
        <p className="text-[11px] font-bold uppercase tracking-wide" style={{ color: 'var(--ink-3)' }}>
          {PATH_LENGTH} Days of Electricity
        </p>
        <h1 className="text-2xl font-semibold" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          {day === PATH_LENGTH ? `🎓 You finished all ${PATH_LENGTH} days!` : `Day ${day} done! ✅`}
        </h1>
        {day === PATH_LENGTH && (
          <p className="text-sm" style={{ color: 'var(--ink-2)' }}>
            Volts and amps, panels, grounding, GFCI, old wiring, permits. You can walk into a room and spot what an
            inspector would flag. That’s a real head start if you ever want to do this for a living.
          </p>
        )}
        {score && (
          <p className="text-sm" style={{ color: 'var(--ink-2)' }}>
            {score.correct}/{score.total} on your own.
            {streakDays > 0 ? ` 🔥 ${streakDays}-day streak.` : ''}
          </p>
        )}

        {day < PATH_LENGTH &&
          (subscribed ? (
            <div className="rounded-2xl p-4" style={{ background: 'var(--surface)', border: '1px solid var(--yellow)' }}>
              <p className="text-base font-bold mb-1">📬 See you tomorrow!</p>
              <p className="text-sm" style={{ color: 'var(--ink-2)' }}>
                Day {day + 1}{nextTitle ? `: ${nextTitle}` : ''} lands in your inbox in the morning.
              </p>
            </div>
          ) : (
            <EmailSignup
              heading={`📬 Day ${day + 1} unlocks tomorrow.`}
              body={`${nextTitle ? `Next up: ${nextTitle}. ` : ''}Get each day in your inbox: one 2-minute lesson every morning for ${PATH_LENGTH} days.`}
              button={`Send me Day ${day + 1}`}
              lead={{ source: 'path-signup', day, score: score ? `${score.correct}/${score.total}` : '' }}
              list="path"
              pathStart={path.start}
              event="PathSignup"
              eventParams={{ day }}
              onSubscribed={() => setSubscribed(true)}
            />
          ))}

        {rewards.map((r) => (
          <ToolReward key={r.tool.id} reward={r} />
        ))}
        <RankCard xp={xp} promotedTo={promotedTo} className="" />

        <button
          type="button"
          onClick={() => {
            setFinished(null)
            setPlaying(null)
          }}
          className="w-full rounded-xl py-3 text-sm font-bold"
          style={{ background: 'transparent', color: 'var(--ink)', border: '2px solid var(--ink)' }}
        >
          See my {PATH_LENGTH} days
        </button>
      </div>,
    )
  }

  return frame(
    <PathHome path={path} unlocked={unlocked} nextDay={nextDay} onStart={start} subscribed={subscribed} />,
  )
}

// The lowest unlocked day not done yet (catch-up first), or null.
function firstOpenDay(path, unlocked) {
  for (let d = 1; d <= unlocked; d++) if (!path.done.includes(d) && pathDay(d)) return d
  return null
}

function PathHome({ path, unlocked, nextDay, onStart }) {
  const doneCount = path.done.length
  const next = nextDay ? pathDay(nextDay) : null
  const tomorrow = unlocked < PATH_LENGTH ? pathDay(unlocked + 1) : null

  return (
    <div className="flex-1 flex flex-col overflow-y-auto px-5 py-8 gap-4">
      <div>
        <h1 className="text-2xl font-semibold" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          ⚡ {PATH_LENGTH} Days of Electricity
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--ink-2)' }}>
          One short lesson a day. Start as a beginner, finish thinking like an inspector.
        </p>
      </div>

      <div className="rounded-2xl p-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-bold">
            {doneCount}/{PATH_LENGTH} days done
          </span>
          <span className="text-xs font-semibold" style={{ color: 'var(--ink-2)' }}>
            Day {unlocked} unlocked
          </span>
        </div>
        <div className="h-2 rounded-full overflow-hidden mb-4" style={{ background: 'var(--surface-2)' }}>
          <div
            className="h-full rounded-full"
            style={{ width: `${Math.round((doneCount / PATH_LENGTH) * 100)}%`, background: 'var(--yellow)' }}
          />
        </div>
        {next ? (
          <>
            <p className="text-[11px] font-bold uppercase tracking-wide" style={{ color: 'var(--ink-3)' }}>
              {next.day < unlocked ? 'Catch up' : 'Today'}
            </p>
            <h2 className="text-lg font-semibold" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              {next.title}
            </h2>
            <p className="text-sm mb-3" style={{ color: 'var(--ink-2)' }}>
              {next.teaser}
            </p>
            <button
              type="button"
              onClick={() => onStart(next.day)}
              className="w-full rounded-xl py-3 text-sm font-bold"
              style={{ background: 'var(--yellow)', color: '#090b0e' }}
            >
              Start Day {next.day}
            </button>
          </>
        ) : (
          <p className="text-sm" style={{ color: 'var(--ink-2)' }}>
            {doneCount >= PATH_LENGTH
              ? `🎉 All ${PATH_LENGTH} days done. You think like an inspector now.`
              : `✅ You're all caught up.${tomorrow ? ` Tomorrow: ${tomorrow.shortTitle}.` : ''}`}
          </p>
        )}
      </div>

      <ol className="flex flex-col gap-2">
        {Array.from({ length: PATH_LENGTH }, (_, i) => i + 1).map((d) => {
          const lesson = pathDay(d)
          const done = path.done.includes(d)
          const open = d <= unlocked && lesson && !done
          const label = lesson?.shortTitle ?? 'Coming soon'
          const status = done ? '✅' : open ? '▶️' : '🔒'
          const note = done
            ? 'Done'
            : d <= unlocked
              ? lesson
                ? 'Ready'
                : 'Being written'
              : d === unlocked + 1
                ? 'Unlocks tomorrow'
                : `Unlocks in ${d - unlocked} days`
          return (
            <li key={d}>
              <button
                type="button"
                disabled={!open && !done}
                onClick={() => onStart(d)}
                className="w-full flex items-center gap-3 rounded-xl px-3 py-2 text-left"
                style={{
                  background: open ? 'var(--surface)' : 'transparent',
                  border: `1px solid ${open ? 'var(--yellow)' : 'var(--border)'}`,
                  opacity: !open && !done ? 0.55 : 1,
                }}
              >
                <span className="text-base">{status}</span>
                <span className="flex-1 text-sm">
                  <span className="font-semibold">Day {d}</span>
                  {d <= Math.max(unlocked + 1, PATH_READY) || done ? ` · ${label}` : ''}
                </span>
                <span className="text-[11px]" style={{ color: 'var(--ink-3)' }}>
                  {note}
                </span>
              </button>
            </li>
          )
        })}
      </ol>

      <Link to="/play" className="text-center text-sm font-semibold underline" style={{ color: 'var(--ink-2)' }}>
        Want more? Play the free rooms
      </Link>
    </div>
  )
}
