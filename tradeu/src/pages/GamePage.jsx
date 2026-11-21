import { useState } from 'react'
import Lesson from '../components/Lesson'
import HomePath from '../components/HomePath'
import SignupGate from '../components/SignupGate'
import SignupThankYou from '../components/SignupThankYou'
import CaptureSheet from '../components/CaptureSheet'
import ToolsTeaser from '../components/ToolsTeaser'
import DailyCard from '../components/DailyCard'
import Toolbox from '../components/Toolbox'
import RankCard from '../components/RankCard'
import { addXp, dailyXp, XP_LESSON } from '../lib/ranks'
import { earnTool, loadTools, STREAK_MILESTONES } from '../lib/toolbox'
import { electricalBasicsLesson, adIntroLesson } from '../lessons/electricalBasics'
import { oldHouseLesson } from '../lessons/oldHouse'
import { dailyLesson, dailyToolKey } from '../lessons/daily'
import { knowYourWiresLesson } from '../lessons/knowYourWires'
import { gfciAfciLesson } from '../lessons/gfciAfci'
import {
  loadCompletedLessonIds,
  saveCompletedLessonIds,
  loadBolts,
  saveBolts,
  loadXp,
  loadLeadCaptured,
  saveLeadCaptured,
  recordPlaySession,
  loadStreakStatus,
  loadDailyResult,
  saveDailyResult,
  loadIntroVariant,
  loadPersona,
  savePersona,
  todayKey,
} from '../lib/progress'
import { trackCustom } from '../lib/pixel'

const lessons = [electricalBasicsLesson, oldHouseLesson, knowYourWiresLesson, gfciAfciLesson]

// Visual-only filler so the path teases more depth than exists yet.
// Always locked, no real content or names behind them.
const COMING_SOON_COUNT = 4
const comingSoonNodes = Array.from({ length: COMING_SOON_COUNT }, (_, i) => ({
  id: `coming-soon-${i}`,
  title: '',
  locked: true,
  completed: false,
  comingSoon: true,
}))

// The intro's first room doubles as the welcome: ad visitors land
// straight in it, so its header and opening line set up the "first
// job" story instead of a separate screen in front of the game.
const FIRST_JOB = {
  modern: {
    jobLabel: 'Day 1 on the job: Bathroom',
    narrative: 'You just landed your first electrical job! Check your work. Start here: tap the outlet next to the sink.',
  },
  'old-house': {
    jobLabel: 'Day 1 on the job: 1950s House',
    narrative: 'Your first electrical job: an old house with no ground wires. Start here: tap the three-prong outlet by the chair.',
  },
}

function firstJob(lesson, variant) {
  const [first, ...rest] = lesson.questions
  return { ...lesson, questions: [{ ...first, ...FIRST_JOB[variant] }, ...rest] }
}

export default function GamePage() {
  const [selectedLessonId, setSelectedLessonId] = useState(null)
  const [completedLessonIds, setCompletedLessonIds] = useState(() => loadCompletedLessonIds())
  const [bolts, setBolts] = useState(() => loadBolts())
  const [xp, setXp] = useState(() => loadXp())
  const [boltPulse, setBoltPulse] = useState(0)
  const [signupSubmitted, setSignupSubmitted] = useState(() => loadLeadCaptured())

  // Daily play streak (consecutive calendar days), shown on the Daily
  // Inspection card -- distinct from `streak`/`bestStreak` below, which
  // is the in-session speed-combo streak.
  const [streakStatus, setStreakStatus] = useState(() => loadStreakStatus())

  // Today's Daily Inspection: one room, the same for everyone today.
  const [today] = useState(() => todayKey())
  const daily = dailyLesson(today)
  const [dailyOpen, setDailyOpen] = useState(false)
  const [dailyResult, setDailyResult] = useState(() => loadDailyResult(today))

  // Collectible tools: one for each room cleared for the first time, each
  // day's Daily Inspection, and streak milestones (lib/toolbox.js).
  const [tools, setTools] = useState(() => loadTools())
  function earn(key) {
    const earned = earnTool(key)
    if (earned) {
      setTools(loadTools())
      trackCustom('ToolEarned', { tool: earned.tool.id, count: earned.count })
    }
    return earned
  }
  const earnRoom = (question) => earn(`room:${question.id}`)

  // Career ladder (lib/ranks.js). A promotion shows on the rank card
  // the next time they're home.
  const [promotedTo, setPromotedTo] = useState(null)
  function awardXp(amount) {
    const { xp: total, promotedTo: rank } = addXp(amount)
    setXp(total)
    if (rank) {
      setPromotedTo(rank)
      trackCustom('RankUp', { rank: rank.title })
    }
  }

  // The speed-combo streak spans whichever lessons get played in one
  // visit -- no single lesson has 10 scoreable items on its own
  // (electrical-basics tops out at 6, the quizzes at 5 each), so
  // tracking it per-lesson would make the 10-in-a-row bonus
  // unreachable. Lives here, not in localStorage: it's a session-long
  // hot streak, fine to lose on a refresh.
  const [streak, setStreak] = useState(0)
  const [bestStreak, setBestStreak] = useState(0)

  // Ads link straight here. A first-time browser plays a 3-room intro,
  // then sees the capture sheet. Anyone who already handed over a lead
  // or finished an intro goes straight home, so returning players land
  // on the Daily Inspection instead of replaying the intro.
  //
  // The intro is an A/B test: half of browsers get the modern rooms,
  // half get Old House. Old House events carry an "OH" prefix
  // (OHIntroStart, OHIntroRoom1Started, ...) so the two funnels sit side
  // by side in Events Manager; the modern names are unchanged.
  const [introVariant] = useState(() => loadIntroVariant())
  const introLesson = firstJob(introVariant === 'old-house' ? oldHouseLesson : adIntroLesson, introVariant)
  const introEvent = (name, params) => trackCustom(introVariant === 'old-house' ? `OH${name}` : name, params)
  const [introScore, setIntroScore] = useState(null)
  // Who they are (DIY, hobby, studying) is an optional tap on the
  // signup card, not a gate before Room 1: any screen in front of the
  // game costs ad visitors.
  const [persona, setPersona] = useState(() => loadPersona())
  function handlePersonaPick(picked) {
    savePersona(picked)
    setPersona(picked)
    introEvent('IntroPersona', { persona: picked })
  }
  const [introStep, setIntroStep] = useState(() => {
    const done = loadLeadCaptured() || loadCompletedLessonIds().some((id) => id === 'electrical-basics' || id === 'old-house')
    return done ? 'done' : 'game'
  }) // game | capture | done

  const selectedLesson = lessons.find((l) => l.id === selectedLessonId) ?? null
  const allLessonsComplete = lessons.every((l) => completedLessonIds.includes(l.id))

  const lessonsWithStatus = [
    ...lessons.map((lesson, i) => ({
      ...lesson,
      completed: completedLessonIds.includes(lesson.id),
      // the first lesson is always open; every other one needs the one
      // before it done (or itself done, e.g. Old House played as the intro)
      locked: i > 0 && !completedLessonIds.includes(lesson.id) && !completedLessonIds.includes(lessons[i - 1].id),
    })),
    ...comingSoonNodes,
  ]

  function handleSelect(lessonId) {
    const target = lessonsWithStatus.find((l) => l.id === lessonId)
    if (!target || target.locked) return
    setSelectedLessonId(lessonId)
  }

  function handleComplete(lessonId) {
    if (completedLessonIds.includes(lessonId)) return
    const next = [...completedLessonIds, lessonId]
    setCompletedLessonIds(next)
    saveCompletedLessonIds(next)
    awardXp(XP_LESSON)
    recordPlaySession()
    setStreakStatus(loadStreakStatus())
  }

  function handleDailyStart() {
    trackCustom('DailyStart', { number: daily.number })
    setDailyOpen(true)
  }
  // Like Wordle, the first finish of the day is the result that counts;
  // "Do it again" replays don't overwrite it.
  function handleDailyComplete(_lessonId, score) {
    if (!dailyResult) {
      saveDailyResult(today, score)
      setDailyResult(score)
      awardXp(dailyXp(daily.questions.length, score))
    }
    recordPlaySession()
    const status = loadStreakStatus()
    setStreakStatus(status)
    STREAK_MILESTONES.filter((m) => status.days >= m).forEach((m) => earn(`streak:${m}`))
    trackCustom('DailyComplete', { number: daily.number, correct: score.correct, total: score.total })
  }
  function handleDailyShare(method) {
    trackCustom('DailyShare', { number: daily.number, method })
  }

  function handleEarnBolt() {
    setBolts((prev) => {
      const next = prev + 1
      saveBolts(next)
      return next
    })
    setBoltPulse((p) => p + 1)
  }

  function handleSignupSubmitted() {
    saveLeadCaptured()
    setSignupSubmitted(true)
  }

  function handleStreakChange(next) {
    setStreak(next)
    setBestStreak((b) => Math.max(b, next))
  }

  function handleStreakReset() {
    setStreak(0)
  }

  // Step 1 of the card (email) counts as the signup; the card stays up
  // for step 2, the optional program match, until onDone.
  function handleIntroLeadSubmitted() {
    introEvent('IntroCaptureSubmitted')
    saveLeadCaptured()
    setSignupSubmitted(true)
  }
  // Unprefixed, like PlayedRoom1, so one Meta custom conversion covers
  // both intros.
  function handleProgramOptIn() {
    trackCustom('ProgramOptIn', { intro: introVariant, persona: persona ?? '' })
  }
  function handleIntroCaptureSkipped() {
    introEvent('IntroCaptureSkipped')
    setIntroStep('done')
  }

  // Funnel-step Pixel events for the ad-linked intro flow only -- this
  // is the one path real ad traffic actually walks, so these are the
  // events worth watching for drop-off. Regular lessons picked off the
  // home path don't fire any of these. Per room N (1-3):
  //
  //   IntroRoomNStarted     room shown
  //   IntroRoomNFirstTap    tapped any hotspot at all (once per room)
  //   IntroMissTap          tapped scenery, missed every hotspot (once per room, {room})
  //   IntroRoomNNudge       8s with no find, hint ring shown
  //   IntroRoomNShowMe      tapped "Show me" to reveal a violation
  //   IntroRoomNFindK       Kth violation found ({total, revealed})
  //   IntroRoomNComplete    tapped Continue out of the room
  //
  // then IntroCaptureShown -> IntroCaptureSubmitted or
  // IntroCaptureSkipped (plus Meta's standard Lead, fired by the capture
  // sheet itself). Names match the
  // ones the previous live build sent, so Events Manager history lines up.
  //
  // IntroStartTimed vs IntroStartUntimed also tells us whether people
  // are opting into the timer at all now that it's no longer forced --
  // useful on its own, and for reading IntroTimeout counts correctly
  // (only the timed group can ever generate one).
  function handleIntroStart(timedMode) {
    introEvent('IntroStart')
    introEvent(timedMode ? 'IntroStartTimed' : 'IntroStartUntimed')
  }
  function handleIntroItemStart(index) {
    introEvent(`IntroRoom${index + 1}Started`)
  }
  function handleIntroItemComplete(index) {
    introEvent(`IntroRoom${index + 1}Complete`)
  }
  function handleIntroFirstTap(index) {
    introEvent(`IntroRoom${index + 1}FirstTap`)
  }
  function handleIntroFind(index, found, total, revealed) {
    introEvent(`IntroRoom${index + 1}Find${found}`, { total, revealed })
    // One unprefixed event for both intros, so a single Meta custom
    // conversion ("Played Room 1") can optimize ads across the A/B test.
    // Only a find of their own counts, not one "Show me" gave away.
    if (index === 0 && found === 1 && !revealed) trackCustom('PlayedRoom1', { intro: introVariant })
  }
  function handleIntroHint(index, kind) {
    introEvent(`IntroRoom${index + 1}${kind === 'show-me' ? 'ShowMe' : 'Nudge'}`)
  }
  function handleIntroSheetClosed(index) {
    introEvent(`IntroRoom${index + 1}SheetClosed`)
  }
  function handleIntroTimeout(index) {
    introEvent('IntroTimeout', { room: index + 1 })
  }
  // Fires once per room when a fresh visitor taps the room itself but
  // misses every hotspot -- a direct read on "do people realize this is
  // tappable at all," separate from just watching completion rates.
  function handleIntroMissTap(index) {
    introEvent('IntroMissTap', { room: index + 1 })
  }
  // The ask comes after the whole intro, not mid-game: the previous live
  // build popped it after Room 1, interrupting players in the room where
  // most of them were already dropping off.
  function handleIntroCaptureShown() {
    if (introStep === 'capture') return
    introEvent('IntroCaptureShown')
    setIntroStep('capture')
  }

  const frame = (children) => (
    <div
      className="min-h-screen w-full flex justify-center md:py-8 md:px-4"
      style={{ background: 'var(--frame)' }}
    >
      <div
        className="relative w-full max-w-[430px] min-h-screen md:min-h-0 flex flex-col overflow-x-clip md:overflow-hidden md:rounded-[2.5rem] md:shadow-2xl md:border"
        style={{ background: 'var(--bg)', borderColor: 'var(--border)' }}
      >
        {children}
      </div>
    </div>
  )

  if (introStep !== 'done') {
    // The exact same Lesson component every other lesson runs through,
    // just with the exit "x" hidden (no way to bail early) and its
    // "Continue" from the finish screen wired to the lead form instead
    // of back to a lesson picker. Lesson stays mounted (sitting on its
    // own LessonComplete screen) while the capture sheet slides up over
    // it, same as ChallengePage keeps its results screen visible behind
    // the sheet rather than cutting to an empty frame.
    return frame(
      <>
        <Lesson
          key="intro"
          lesson={introLesson}
          showExit={false}
          autoExitMs={1800}
          onExit={handleIntroCaptureShown}
          onComplete={(lessonId, score) => {
            handleComplete(lessonId)
            setIntroScore(score)
          }}
          bolts={bolts}
          boltPulse={boltPulse}
          onEarnBolt={handleEarnBolt}
          streak={streak}
          bestStreak={bestStreak}
          onStreakChange={handleStreakChange}
          onStreakReset={handleStreakReset}
          onStart={handleIntroStart}
          onItemStart={handleIntroItemStart}
          onItemComplete={handleIntroItemComplete}
          onTimeout={handleIntroTimeout}
          onMissTap={handleIntroMissTap}
          onFirstTap={handleIntroFirstTap}
          onFind={handleIntroFind}
          onHint={handleIntroHint}
          onSheetClosed={handleIntroSheetClosed}
          onRoomCleared={earnRoom}
        />
        <CaptureSheet
          visible={introStep === 'capture'}
          onSaved={handleIntroLeadSubmitted}
          onProgramOptIn={handleProgramOptIn}
          onDone={() => setIntroStep('done')}
          onSkip={handleIntroCaptureSkipped}
          score={introScore}
          introVariant={introVariant}
          persona={persona}
          tools={tools}
          onPersona={handlePersonaPick}
        />
      </>,
    )
  }

  if (dailyOpen) {
    return frame(
      <Lesson
        key={`daily-${today}`}
        lesson={daily}
        onExit={() => setDailyOpen(false)}
        onComplete={handleDailyComplete}
        onRoomCleared={(question) => earn(dailyToolKey(today, daily, question))}
        bolts={bolts}
        boltPulse={boltPulse}
        onEarnBolt={handleEarnBolt}
        streak={streak}
        bestStreak={bestStreak}
        onStreakChange={handleStreakChange}
        onStreakReset={handleStreakReset}
      />,
    )
  }

  return frame(
    selectedLesson ? (
      <Lesson
        key={selectedLesson.id}
        lesson={selectedLesson}
        onExit={() => setSelectedLessonId(null)}
        onComplete={handleComplete}
        onRoomCleared={earnRoom}
        bolts={bolts}
        boltPulse={boltPulse}
        onEarnBolt={handleEarnBolt}
        streak={streak}
        bestStreak={bestStreak}
        onStreakChange={handleStreakChange}
        onStreakReset={handleStreakReset}
      />
    ) : (
      <HomePath
        lessons={lessonsWithStatus}
        onSelect={handleSelect}
        bolts={bolts}
        header={
          <DailyCard
            daily={daily}
            result={dailyResult}
            streak={streakStatus}
            onStart={handleDailyStart}
            onShare={handleDailyShare}
          />
        }
        toolbox={
          <>
            <RankCard xp={xp} promotedTo={promotedTo} />
            <Toolbox tools={tools} />
          </>
        }
        footer={
          <>
            <ToolsTeaser />
            {allLessonsComplete ? (
              signupSubmitted ? (
                <SignupThankYou />
              ) : (
                <SignupGate onSubmitted={handleSignupSubmitted} />
              )
            ) : null}
          </>
        }
      />
    ),
  )
}
