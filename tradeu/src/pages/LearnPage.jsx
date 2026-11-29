import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Lesson from '../components/Lesson'
import ToolReward from '../components/ToolReward'
import RankCard from '../components/RankCard'
import EmailSignup, { loadSubscribed } from '../components/EmailSignup'
import { PATH_LENGTH, loadPath, nextLesson, pathDay, savePath } from '../lessons/path'
import { dailyNumber, isInspectionDay } from '../lessons/daily'
import { earnTool, STREAK_MILESTONES } from '../lib/toolbox'
import { addXp, dailyXp } from '../lib/ranks'
import { trackCustom } from '../lib/pixel'
import {
  loadBolts,
  saveBolts,
  loadXp,
  loadStreakStatus,
  loadDailyResult,
  recordPlaySession,
  todayKey,
} from '../lib/progress'

// "Learn Electricity in 30 Lessons" (/learn), the ad landing page.
// A new visitor lands straight in Lesson 1. Like Duolingo: play as many
// as you want, finishing one unlocks the next, and today's Daily
// Inspection (/daily) is always one tap away for a change of pace.
//
// The email ask is "save your progress": offered (skippable) after each
// of the first lessons, then required to start Lesson GATE_AT. Players
// in earlier tests got far but never left an email; this asks at the
// point they'd lose the most by leaving.
//
// Pixel events:
//   PathLanding       page opened ({day: next lesson, via, returning})
//   PathDayStart      a lesson opened ({day})
//   PathPlayed        Lesson 1's first violation found on their own (optimize ads for this)
//   PathDayComplete   a lesson finished ({day, correct, total})
//   PathSignupShown   the email ask appeared ({day, gate})
//   PathSignup        email sent ({day, gate}, plus Meta's standard Lead)
//   PathFinished      Lesson 30 done (Level 1 complete)
const GATE_AT = 4

function initialPath(today) {
  const stored = loadPath()
  if (stored) return { path: stored, fresh: false }
  const path = { start: today, done: [] }
  savePath(path)
  return { path, fresh: true }
}

export default function LearnPage() {
  const [today] = useState(() => todayKey())
  const [init] = useState(() => initialPath(today))
  const [path, setPath] = useState(init.path)
  const next = nextLesson(path)
  const [subscribed, setSubscribed] = useState(() => loadSubscribed())
  const gated = (n) => n >= GATE_AT && !subscribed

  // First visit, or arriving from an email: straight into the lesson.
  const [playing, setPlaying] = useState(() => {
    const params = new URLSearchParams(window.location.search)
    // Local testing only: ?lesson=N opens any lesson.
    const forced = Number(params.get('lesson'))
    if (import.meta.env.DEV && forced >= 1 && pathDay(forced)) return forced
    if (init.fresh) return 1
    if (params.get('utm_source') === 'email' && next && !(next >= GATE_AT && !loadSubscribed())) return next
    return null
  })
  // Set when the lesson's last item is done; shown once Lesson exits
  // its own complete screen.
  const [pending, setPending] = useState(null)
  const [finished, setFinished] = useState(null) // { day, score, promotedTo, streakDays }
  const [bolts, setBolts] = useState(() => loadBolts())
  const [boltPulse, setBoltPulse] = useState(0)
  const [combo, setCombo] = useState(0)
  const [bestCombo, setBestCombo] = useState(0)
  const [xp, setXp] = useState(() => loadXp())
  const [rewards, setRewards] = useState([])

  useEffect(() => {
    const via = new URLSearchParams(window.location.search).get('utm_source') ?? ''
    trackCustom('PathLanding', { day: next ?? PATH_LENGTH, via, returning: !init.fresh })
    // once per page load
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // The ask shows on a finish screen (unless they're done) and on the
  // home screen when the next lesson is behind the gate.
  const askingAfter = finished && !subscribed && finished.day < PATH_LENGTH ? finished.day : null
  useEffect(() => {
    if (askingAfter) trackCustom('PathSignupShown', { day: askingAfter, gate: askingAfter + 1 >= GATE_AT })
    // only when a finish screen first appears
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished])

  function start(day) {
    setRewards([])
    setPending(null)
    setFinished(null)
    setPlaying(day)
    window.scrollTo(0, 0)
  }

  useEffect(() => {
    if (playing) trackCustom('PathDayStart', { day: playing })
  }, [playing])

  function handleComplete(_id, score) {
    const day = playing
    let promotedTo = null
    if (!path.done.includes(day)) {
      const updated = { ...path, done: [...path.done, day] }
      savePath(updated)
      setPath(updated)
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

  // Rooms earn their tool when cleared; quiz lessons get theirs on finish.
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
      const n = prev + 1
      saveBolts(n)
      return n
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

  const signup = (day, gate) => (
    <EmailSignup
      heading={gate ? `🔒 Save your progress to unlock Lesson ${day + 1}` : '💾 Save your progress'}
      body={
        gate
          ? `You've finished ${path.done.length} lessons. Add your email so you don't lose them, then keep going. Free.`
          : "Add your email so your lessons, tools and rank follow you to any device. We'll send one game a day too."
      }
      button={gate ? `Save & unlock Lesson ${day + 1}` : 'Save my progress'}
      lead={{ source: 'path-signup', day, gate }}
      list="path"
      pathStart={path.start}
      event="PathSignup"
      eventParams={{ day, gate }}
      onSubscribed={() => setSubscribed(true)}
    />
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
          // Quiz lessons have no room to clear, so the tool comes at the end.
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
    const upNext = next ? pathDay(next) : null
    const locked = upNext && gated(upNext.day)
    return frame(
      <div className="flex flex-col gap-4 px-5 py-8">
        <p className="text-[11px] font-bold uppercase tracking-wide" style={{ color: 'var(--ink-3)' }}>
          Learn Electricity · Level 1 · {path.done.length}/{PATH_LENGTH}
        </p>
        <h1 className="text-2xl font-semibold" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          {day === PATH_LENGTH ? '⬆️ Level 1 complete!' : `Lesson ${day} done! ✅`}
        </h1>
        {day === PATH_LENGTH && (
          <p className="text-sm" style={{ color: 'var(--ink-2)' }}>
            Volts and amps, panels, grounding, GFCI, old wiring, permits. You can walk into a room and spot what an
            inspector would flag. Next up is Level 2: remodels and upgrades, like panel upgrades, EV chargers and
            solar. It’s on its way, and until then there’s a new Daily Inspection every day.
          </p>
        )}
        {score && (
          <p className="text-sm" style={{ color: 'var(--ink-2)' }}>
            {score.correct}/{score.total} on your own.
            {streakDays > 0 ? ` 🔥 ${streakDays}-day streak.` : ''}
          </p>
        )}

        {upNext && locked && signup(upNext.day - 1, true)}
        {upNext && !locked && (
          <NextCard lesson={upNext} label="Up next" onStart={() => start(upNext.day)} />
        )}
        {upNext && !locked && !subscribed && signup(day, false)}

        {rewards.map((r) => (
          <ToolReward key={r.tool.id} reward={r} />
        ))}
        <RankCard xp={xp} promotedTo={promotedTo} className="" />

        <DailyCard today={today} />

        <button
          type="button"
          onClick={() => {
            setFinished(null)
            setPlaying(null)
          }}
          className="w-full rounded-xl py-3 text-sm font-bold"
          style={{ background: 'transparent', color: 'var(--ink)', border: '2px solid var(--ink)' }}
        >
          See my lessons
        </button>
      </div>,
    )
  }

  const upNext = next ? pathDay(next) : null
  return frame(
    <div className="flex-1 flex flex-col overflow-y-auto px-5 py-8 gap-4">
      <div>
        <h1 className="text-2xl font-semibold" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          ⚡ Learn Electricity
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--ink-2)' }}>
          Level 1: {PATH_LENGTH} short lessons. Start as a beginner and learn to think like an inspector.
        </p>
      </div>

      <div className="rounded-2xl p-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-bold">
            Level 1 · {path.done.length}/{PATH_LENGTH} lessons
          </span>
        </div>
        <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--surface-2)' }}>
          <div
            className="h-full rounded-full"
            style={{ width: `${Math.round((path.done.length / PATH_LENGTH) * 100)}%`, background: 'var(--yellow)' }}
          />
        </div>
        {!upNext && (
          <p className="text-sm mt-3" style={{ color: 'var(--ink-2)' }}>
            ⬆️ Level 1 complete! Level 2 (remodels and upgrades) is on its way. Keep your streak going with the Daily Inspection.
          </p>
        )}
      </div>

      {upNext && (gated(upNext.day) ? signup(upNext.day - 1, true) : (
        <NextCard lesson={upNext} label={path.done.length ? 'Keep going' : 'Start here'} onStart={() => start(upNext.day)} />
      ))}

      <DailyCard today={today} />

      <ol className="flex flex-col gap-2">
        {Array.from({ length: PATH_LENGTH }, (_, i) => i + 1).map((d) => {
          const lesson = pathDay(d)
          const done = path.done.includes(d)
          const open = lesson && !done && d === next && !gated(d)
          const status = done ? '✅' : open ? '▶️' : '🔒'
          const note = done ? 'Replay' : open ? 'Start' : d === next ? 'Save progress' : `Finish ${d - 1} first`
          return (
            <li key={d}>
              <button
                type="button"
                disabled={!open && !done}
                onClick={() => start(d)}
                className="w-full flex items-center gap-3 rounded-xl px-3 py-2 text-left"
                style={{
                  background: open ? 'var(--surface)' : 'transparent',
                  border: `1px solid ${open ? 'var(--yellow)' : 'var(--border)'}`,
                  opacity: !open && !done ? 0.55 : 1,
                }}
              >
                <span className="text-base">{status}</span>
                <span className="flex-1 text-sm">
                  <span className="font-semibold">{d}.</span> {lesson?.shortTitle ?? 'Coming soon'}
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
    </div>,
  )
}

function NextCard({ lesson, label, onStart }) {
  return (
    <div className="rounded-2xl p-4" style={{ background: 'var(--surface)', border: '1px solid var(--yellow)' }}>
      <p className="text-[11px] font-bold uppercase tracking-wide" style={{ color: 'var(--ink-3)' }}>
        {label}
      </p>
      <h2 className="text-lg font-semibold" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
        {lesson.title}
      </h2>
      <p className="text-sm mb-3" style={{ color: 'var(--ink-2)' }}>
        {lesson.teaser}
      </p>
      <button
        type="button"
        onClick={onStart}
        className="w-full rounded-xl py-3 text-sm font-bold"
        style={{ background: 'var(--yellow)', color: '#090b0e' }}
      >
        Start Lesson {lesson.day}
      </button>
    </div>
  )
}

// Today's Daily Inspection: the new game every day, for when they want
// a change from the lessons.
function DailyCard({ today }) {
  const played = Boolean(loadDailyResult(today))
  const saturday = isInspectionDay(today)
  return (
    <Link
      to="/daily?utm_source=learn"
      onClick={() => trackCustom('PathDailyClick', { played })}
      className="flex items-center gap-3 rounded-2xl p-4"
      style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
    >
      <span className="text-2xl">{played ? '✅' : saturday ? '⭐' : '🎲'}</span>
      <span className="flex-1">
        <span className="block text-sm font-bold">
          {saturday ? 'Inspection Day' : 'Daily Inspection'} #{dailyNumber(today)}
        </span>
        <span className="block text-xs" style={{ color: 'var(--ink-2)' }}>
          {played ? 'Done today. A new room drops tomorrow.' : 'A new room every day. Want a change of pace?'}
        </span>
      </span>
      <span className="text-sm font-bold" style={{ color: 'var(--ink-2)' }}>
        {played ? '' : 'Play →'}
      </span>
    </Link>
  )
}
