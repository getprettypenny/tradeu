import { useEffect, useState } from 'react'
import LessonProgressBar from './LessonProgressBar'
import FeedbackSheet from './FeedbackSheet'
import ToolReward from './ToolReward'
import QuizQuestion from './QuizQuestion'
import WireQuestion from './WireQuestion'
import PassFailQuestion from './PassFailQuestion'
import SortQuestion from './SortQuestion'
import TapQuestion from './TapQuestion'
import Outlet from './scenes/Outlet'
import { playBonus, playFound, playSceneClear, playTimeout } from '../lib/sound'
import { loadRoomsSeen, recordRoomSeen } from '../lib/progress'
import BoltCelebration from './BoltCelebration'
import Coach from './Coach'

const ROUND_SECONDS = 25
const COMBO_SIZE = 10
const COMBO_BONUS_SECONDS = 10
const HOTSPOT_HINT_ROOM_LIMIT = 3
// Escalating help in inspect rooms, so nobody is stuck behind a locked
// Continue button: after this long without a find, the next unfound
// violation gets the "tap here" ring (a room can set nudgeAfterMs and
// showMeAfterMs to change these)...
const NUDGE_AFTER_MS = 8000
// ...and after this long, a "Show me" button reveals it outright.
const SHOW_ME_AFTER_MS = 15000
// How far (in scene units; scenes are 400 wide) a tap on the room can
// land from a hotspot and still count as tapping it. Twice the drawn
// tap area, so a near miss on a phone still lands.
const SNAP_RADIUS = 44
// Volt's lines (components/Coach.jsx), at moments Duolingo's owl would
// pipe up. One shows at a time and stays until the player moves on to
// the next item (a timer hid it before people finished reading).
const COMBO_LINES = {
  3: '3 in a row! 🔥 You’re getting the hang of this.',
  5: '5 in a row! You’re on a roll!',
  10: '10 in a row! That’s inspector-level stuff. ⚡',
  15: '15 in a row! Are you sure you’re not already an electrician?',
  20: '20 in a row! Unstoppable. 🏆',
}
const FIRST_MISS_LINE = 'No worries, everybody misses some! Check the answer, then keep going.'
const HALFWAY_LINE = 'Halfway there! Keep going. 💪'
const LAST_LINE = 'Last one! Finish strong.'

function LessonComplete({ lesson, correct, total, bestStreak, onRestart, onExit, autoExitMs }) {
  // The ad intro moves on by itself once the celebration has played:
  // players who finished all three rooms were stopping here instead of
  // tapping Continue through to the signup card.
  useEffect(() => {
    if (!autoExitMs) return
    const timer = setTimeout(onExit, autoExitMs)
    return () => clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoExitMs])

  return (
    <div className="relative flex-1 flex flex-col items-center justify-center text-center px-8 py-10 gap-2 overflow-hidden">
      <BoltCelebration />
      <div className="pop-in text-5xl">🎉</div>
      <h2 className="text-xl font-semibold" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
        Lesson complete!
      </h2>
      <div className="flex items-center gap-2 text-2xl font-bold mt-1" style={{ color: 'var(--yellow)' }}>
        <span aria-hidden="true">⚡</span>
        <span>+{correct}</span>
      </div>
      <p className="text-sm" style={{ color: 'var(--ink-2)' }}>
        {correct}/{total} correct in {lesson.title}.
      </p>
      {bestStreak >= COMBO_SIZE && (
        <p className="text-sm font-semibold" style={{ color: 'var(--yellow-bright)' }}>
          🔥 {bestStreak}-answer speed streak!
        </p>
      )}
      <button
        type="button"
        onClick={onExit}
        className="mt-4 w-full rounded-xl py-3 text-sm font-semibold"
        style={{ background: 'var(--yellow)', color: '#090b0e' }}
      >
        Continue
      </button>
      <button
        type="button"
        onClick={onRestart}
        className="w-full rounded-xl py-3 text-sm font-semibold"
        style={{ background: 'transparent', color: 'var(--ink-2)' }}
      >
        Do it again
      </button>
    </div>
  )
}

// Every lesson -- room-inspection or multiple-choice alike -- drops
// straight into its first item and plays untimed. There used to be a
// "Ready?" gate with an opt-in timer: ~99.5% of ad visitors never
// tapped past it, and cold first-timers hit a 100% timeout rate in
// timed mode, so both are gone. When timing is on, each
// question/scene gets 25 seconds, and running out only costs that one
// item (found hotspots so far in the room, or an unanswered question)
// -- it never throws out progress on earlier items in the lesson.
//
// The combo streak is deliberately NOT owned here: no single lesson
// has 10 scoreable items on its own (electrical-basics tops out at 6
// violations, the quizzes at 5 questions each), so a per-lesson streak
// could never actually reach the 10-in-a-row bonus. GamePage tracks it
// across whichever lessons get played in one visit and hands it down
// as `streak`/`bestStreak`, so momentum carries from one lesson into
// the next.
export default function Lesson({
  lesson,
  onExit,
  onComplete,
  bolts,
  boltPulse,
  onEarnBolt,
  showExit = true,
  streak,
  bestStreak,
  onStreakChange,
  onStreakReset,
  // Optional funnel-analytics hooks. Nobody passes these for a normal
  // lesson picked off the home path -- they exist so GamePage's
  // fresh-visitor intro run can report Pixel events for each step
  // (Start tapped, each room/question cleared, a timeout hit) without
  // Lesson itself knowing anything about Pixel or ad funnels.
  onStart,
  onItemComplete,
  onItemStart,
  onTimeout,
  onMissTap,
  // Inside-the-room signals, so a stalled room can be told apart:
  // never touched it, touched it but found nothing, or found some and
  // got stuck. onFind gets (index, found, total, revealed) where
  // `revealed` means "Show me" gave it away; onHint gets (index, kind)
  // with kind 'nudge' (idle ring shown) or 'show-me' (button tapped).
  // onSheetClosed(index) fires when the room-clearing explanation is
  // dismissed without its Next room button.
  onFirstTap,
  onFind,
  onHint,
  onSheetClosed,
  // onRoomCleared(question) runs on the find that clears a room, and
  // returns the tool it earned ({ tool, count }) or null; the reward
  // then shows in the room-cleared messages.
  onRoomCleared,
  autoExitMs,
}) {
  // The opt-in timer is gone, so every lesson plays untimed; the timed
  // code paths below stay dormant.
  const timedMode = false
  const [questionIndex, setQuestionIndex] = useState(0)
  const [foundIds, setFoundIds] = useState([])
  const [activeTap, setActiveTap] = useState(null)
  const [selectedOptionId, setSelectedOptionId] = useState(null)
  const [results, setResults] = useState([])
  const [complete, setComplete] = useState(false)
  const [timeLeft, setTimeLeft] = useState(ROUND_SECONDS)
  const [timedOut, setTimedOut] = useState(false)
  const [retryTick, setRetryTick] = useState(0)
  const [showHotspotHint, setShowHotspotHint] = useState(false)
  const [hintLevel, setHintLevel] = useState(0) // 0 none | 1 nudge ring | 2 + "Show me" button
  const [revealedIds, setRevealedIds] = useState([])
  const [hasTapped, setHasTapped] = useState(false)
  const [missReported, setMissReported] = useState(false)
  const [reward, setReward] = useState(null) // { tool, count, index }
  const [coach, setCoach] = useState(null) // { key, text }
  const [missedOnce, setMissedOnce] = useState(false)

  function say(text, mood) {
    setCoach({ key: Date.now(), text, mood })
  }

  // Reported on mount: there's no Start button any more.
  useEffect(() => {
    onStart?.(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const question = lesson.questions[questionIndex]
  const isQuiz = question.type === 'quiz'

  // Counts this room against the lifetime total the first time it's
  // actually shown (only for inspect-type rooms --
  // quiz screens don't have hotspots to hint at).
  useEffect(() => {
    if (isQuiz) return
    setShowHotspotHint(loadRoomsSeen() < HOTSPOT_HINT_ROOM_LIMIT)
    recordRoomSeen()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionIndex])
  // Volt opens the lesson with its story line (lesson.intro), if any.
  useEffect(() => {
    if (lesson.intro) say(lesson.intro, 'go')
    // once per lesson
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Progress cheers as each new item starts (lessons of 3+ items).
  useEffect(() => {
    const n = lesson.questions.length
    if (questionIndex === 0 || n < 3) return
    if (questionIndex === n - 1) say(LAST_LINE, 'cheer')
    else if (n >= 4 && questionIndex === Math.floor(n / 2)) say(HALFWAY_LINE, 'go')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionIndex])
  useEffect(() => {
    onItemStart?.(questionIndex, lesson.questions.length)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionIndex])

  // Per-room, per-attempt flags behind the once-per-room events.
  useEffect(() => {
    setHasTapped(false)
    setMissReported(false)
  }, [questionIndex, retryTick])

  const isLastQuestion = questionIndex === lesson.questions.length - 1
  // `visual: false` shows no picture (the newer lessons' guess questions).
  const QuizVisual = question.visual === false ? null : (question.visual ?? Outlet)

  // "inspect" progress
  const totalViolations = !isQuiz ? question.hotspots.filter((h) => h.isViolation).length : 0
  const foundViolations = !isQuiz
    ? question.hotspots.filter((h) => h.isViolation && foundIds.includes(h.id)).length
    : 0
  const allFound = totalViolations === 0 ? false : foundViolations === totalViolations

  const canContinue = isQuiz ? selectedOptionId !== null : allFound

  // The violation hints point at: a tutorial room's guided hotspot until
  // it's found, otherwise the first violation still unfound.
  const guideActive = !isQuiz && !!question.guideHotspotId && !foundIds.includes(question.guideHotspotId)
  const nudgeTarget =
    isQuiz || allFound
      ? null
      : guideActive
        ? question.hotspots.find((h) => h.id === question.guideHotspotId)
        : question.hotspots.find((h) => h.isViolation && !foundIds.includes(h.id))
  const nudgeId = hintLevel >= 1 ? (nudgeTarget?.id ?? null) : null
  const roomReward = allFound && reward?.index === questionIndex ? reward : null

  // The idle clock restarts on every new room, retry and find. A guided
  // room starts already nudged; that one isn't reported, since it says
  // nothing about the player being stuck.
  useEffect(() => {
    setHintLevel(guideActive ? 1 : 0)
    if (isQuiz || allFound || timedOut) return
    const timers = [setTimeout(() => setHintLevel(2), question.showMeAfterMs ?? SHOW_ME_AFTER_MS)]
    if (!guideActive) {
      timers.push(
        setTimeout(() => {
          setHintLevel((l) => Math.max(l, 1))
          onHint?.(questionIndex, 'nudge')
        }, question.nudgeAfterMs ?? NUDGE_AFTER_MS),
      )
    }
    return () => timers.forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [questionIndex, retryTick, foundViolations, allFound, timedOut])
  const currentRatio = isQuiz
    ? selectedOptionId !== null
      ? 1
      : 0
    : totalViolations === 0
      ? 1
      : foundViolations / totalViolations

  // Fresh 25s every time a new item starts or the current one is retried.
  useEffect(() => {
    setTimeLeft(ROUND_SECONDS)
    setTimedOut(false)
  }, [questionIndex, retryTick])

  // Ticks down while the item is actually in progress. Stops the moment
  // it's been solved (canContinue) so nobody times out while just
  // reading the feedback before clicking Continue. Doesn't run at all
  // in untimed mode.
  useEffect(() => {
    if (!timedMode || complete || timedOut || canContinue) return
    if (timeLeft <= 0) {
      playTimeout()
      setTimedOut(true)
      onStreakReset?.()
      onTimeout?.(questionIndex, lesson.questions.length)
      return
    }
    const id = setTimeout(() => setTimeLeft((t) => t - 1), 1000)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [complete, timedOut, canContinue, timeLeft])

  function registerCorrect() {
    onEarnBolt?.()
    playFound()
    const next = streak + 1
    onStreakChange?.(next)
    if (COMBO_LINES[next]) say(COMBO_LINES[next], 'cheer')
    if (next % COMBO_SIZE === 0) {
      playBonus()
      setTimeLeft((t) => t + COMBO_BONUS_SECONDS)
    }
  }

  function handleTap(hotspot, { revealed = false } = {}) {
    setActiveTap(hotspot)
    if (!revealed && !hasTapped) {
      setHasTapped(true)
      onFirstTap?.(questionIndex)
    }
    if (foundIds.includes(hotspot.id)) return
    setFoundIds((prev) => (prev.includes(hotspot.id) ? prev : [...prev, hotspot.id]))
    if (!hotspot.isViolation) return
    // A revealed answer still unlocks Continue but earns no bolt.
    if (revealed) setRevealedIds((prev) => [...prev, hotspot.id])
    else registerCorrect()
    onFind?.(questionIndex, foundViolations + 1, totalViolations, revealed)
    if (foundViolations + 1 === totalViolations) {
      const earned = onRoomCleared?.(question)
      if (earned) setReward({ ...earned, index: questionIndex })
    }
  }

  function handleShowMe() {
    if (!nudgeTarget) return
    onHint?.(questionIndex, 'show-me')
    handleTap(nudgeTarget, { revealed: true })
  }

  function handleSelect(optionId) {
    if (selectedOptionId !== null) return
    setSelectedOptionId(optionId)
    if (optionId === question.correctOptionId) {
      registerCorrect()
    } else {
      onStreakReset?.()
      if (!missedOnce) {
        setMissedOnce(true)
        say(FIRST_MISS_LINE, 'encourage')
      }
    }
  }

  // A tap on the scene that lands near a hotspot counts as tapping it:
  // the drawn targets are small on a phone, and real usage showed lots
  // of players tapping the room but just missing. Anything farther off
  // is reported as a miss, so we can tell "people don't realize this is
  // interactive" apart from "people aren't engaging at all." Nobody
  // wires onMissTap for a normal lesson picked off the home path.
  function handleBackgroundClick(e) {
    if (isQuiz) return
    if (e.target.closest('[role="button"]')) return
    const near = nearestHotspot(e)
    if (near) {
      handleTap(near)
      return
    }
    // Once per room, so the count reads as players rather than taps.
    if (missReported) return
    setMissReported(true)
    onMissTap?.(questionIndex, lesson.questions.length)
  }

  // The hotspot within SNAP_RADIUS (scene units) of the tap, if any.
  function nearestHotspot(e) {
    let svg = e.target.closest('svg')
    while (svg?.ownerSVGElement) svg = svg.ownerSVGElement
    const ctm = svg?.getScreenCTM()
    if (!ctm) return null
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse())
    let best = null
    let bestDist = SNAP_RADIUS
    for (const h of question.hotspots) {
      const d = Math.hypot(h.cx - p.x, h.cy - p.y)
      if (d <= bestDist) {
        best = h
        bestDist = d
      }
    }
    return best
  }

  function handleTryAgain() {
    setFoundIds([])
    setRevealedIds([])
    setSelectedOptionId(null)
    setActiveTap(null)
    setRetryTick((t) => t + 1)
  }

  function handleContinue() {
    setCoach(null)
    if (!isQuiz) playSceneClear()
    onItemComplete?.(questionIndex, lesson.questions.length)
    const score = isQuiz
      ? { correct: selectedOptionId === question.correctOptionId ? 1 : 0, total: 1 }
      : { correct: totalViolations - revealedIds.length, total: totalViolations }

    const nextResults = [...results, score]

    if (isLastQuestion) {
      setResults(nextResults)
      setComplete(true)
      onComplete?.(lesson.id, {
        correct: nextResults.reduce((sum, r) => sum + r.correct, 0),
        total: nextResults.reduce((sum, r) => sum + r.total, 0),
      })
      return
    }

    setResults(nextResults)
    setQuestionIndex((i) => i + 1)
    setFoundIds([])
    setRevealedIds([])
    setSelectedOptionId(null)
  }

  function handleRestart() {
    setQuestionIndex(0)
    setFoundIds([])
    setRevealedIds([])
    setActiveTap(null)
    setSelectedOptionId(null)
    setResults([])
    setComplete(false)
  }

  if (complete) {
    const totalCorrect = results.reduce((sum, r) => sum + r.correct, 0)
    const totalPossible = results.reduce((sum, r) => sum + r.total, 0)
    return (
      <LessonComplete
        lesson={lesson}
        correct={totalCorrect}
        total={totalPossible}
        bestStreak={bestStreak}
        onRestart={handleRestart}
        onExit={onExit}
        autoExitMs={autoExitMs}
      />
    )
  }

  const { Scene } = question
  const timerUrgent = timeLeft <= 8

  return (
    <>
      <LessonProgressBar
        questionCount={lesson.questions.length}
        questionIndex={questionIndex}
        currentRatio={currentRatio}
        onExit={onExit}
        showExit={showExit}
        bolts={bolts}
        boltPulse={boltPulse}
      />

      {timedOut ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center px-8 gap-3">
          <div className="text-5xl">⏰</div>
          <h2 className="text-xl font-semibold" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            Oh no, you ran out of time!
          </h2>
          <p className="text-sm" style={{ color: 'var(--ink-2)' }}>
            Want to try the game again?
          </p>
          <button
            type="button"
            onClick={handleTryAgain}
            className="mt-2 w-full rounded-xl py-3 text-sm font-semibold"
            style={{ background: 'var(--yellow)', color: '#090b0e' }}
          >
            Try Again
          </button>
        </div>
      ) : (
        <>
          <main className="flex-1 px-4 pb-4 flex flex-col overflow-y-auto" onClick={handleBackgroundClick}>
            <div className="flex items-center justify-between mb-1">
              <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--ink-3)' }}>
                {question.jobLabel}
              </p>
              {timedMode && (
                <p
                  className="text-xs font-bold tabular-nums"
                  style={{ color: timerUrgent ? 'var(--red)' : 'var(--ink-3)' }}
                >
                  ⏱ 0:{String(timeLeft).padStart(2, '0')}
                </p>
              )}
            </div>
            {question.narrative && (
              <p className="text-sm mb-3" style={{ color: 'var(--ink-2)' }}>
                {question.narrative}
              </p>
            )}


            {isQuiz ? (
              question.interaction === 'wires' ? (
                <WireQuestion question={question} selectedOptionId={selectedOptionId} onSelect={handleSelect} />
              ) : question.interaction === 'passfail' ? (
                <PassFailQuestion key={question.id} question={question} selectedOptionId={selectedOptionId} onSelect={handleSelect} />
              ) : question.interaction === 'sort' ? (
                <SortQuestion key={question.id} question={question} selectedOptionId={selectedOptionId} onSelect={handleSelect} />
              ) : question.interaction === 'tap' ? (
                <TapQuestion key={question.id} question={question} selectedOptionId={selectedOptionId} onSelect={handleSelect} />
              ) : (
                <>
                  {QuizVisual && <QuizVisual />}
                  <QuizQuestion question={question} selectedOptionId={selectedOptionId} onSelect={handleSelect} />
                </>
              )
            ) : (
              <>
                {/* The room's goal and progress, always visible: funnel
                    data showed most players never finished Room 1. */}
                <div
                  className="flex items-center justify-between mb-3 px-3 py-2 text-xs font-semibold"
                  style={{ background: 'var(--surface-2)', color: 'var(--ink-2)', border: '1px solid var(--border)' }}
                >
                  <span>
                    Find {totalViolations} {totalViolations === 1 ? 'violation' : 'violations'}
                  </span>
                  <span className="tabular-nums" style={{ color: allFound ? 'var(--green)' : 'var(--yellow)' }}>
                    {foundViolations}/{totalViolations} found
                  </span>
                </div>
                <Scene
                  onTap={handleTap}
                  foundIds={foundIds}
                  showHint={showHotspotHint && !nudgeId}
                  nudgeId={nudgeId}
                />
                {allFound && (
                  <div
                    className="pop-in mt-4 rounded-xl p-4 text-sm"
                    style={{ background: 'var(--green-soft)', color: 'var(--green)', border: '1px solid var(--green)' }}
                  >
                    🎉 {question.completeMessage}
                    {roomReward && <ToolReward reward={roomReward} />}
                  </div>
                )}
              </>
            )}
          </main>

          {/* Sticky so Continue and "Show me" stay on screen when the room is
              taller than a short in-app browser. */}
          <footer className="sticky bottom-0 z-10 px-4 pb-6 pt-2 flex flex-col gap-2" style={{ background: 'var(--bg)' }}>
            {coach && <Coach key={coach.key} text={coach.text} mood={coach.mood} />}
            {hintLevel >= 2 && nudgeTarget && (
              <button
                type="button"
                onClick={handleShowMe}
                className="pop-in w-full rounded-xl py-3 text-sm font-semibold"
                style={{ background: 'transparent', color: 'var(--ink)', border: '2px solid var(--ink)' }}
              >
                Stuck? Show me
              </button>
            )}
            <button
              type="button"
              disabled={!canContinue}
              onClick={handleContinue}
              className="w-full rounded-xl py-3 text-sm font-semibold transition-colors"
              style={{
                background: canContinue ? 'var(--yellow)' : 'var(--border)',
                color: canContinue ? '#090b0e' : 'var(--ink-3)',
                cursor: canContinue ? 'pointer' : 'not-allowed',
              }}
            >
              {isLastQuestion ? 'Finish lesson' : 'Continue'}
            </button>
          </footer>

          {!isQuiz && (
            <FeedbackSheet
              hotspot={activeTap}
              onClose={() => {
                if (allFound) onSheetClosed?.(questionIndex)
                setActiveTap(null)
              }}
              completeMessage={allFound ? question.completeMessage : null}
              reward={roomReward}
              nextLabel={isLastQuestion ? 'Finish lesson' : 'Next room →'}
              onNext={
                allFound
                  ? () => {
                      setActiveTap(null)
                      handleContinue()
                    }
                  : null
              }
            />
          )}
        </>
      )}
    </>
  )
}
