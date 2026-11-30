import { electricalBasicsLesson } from './electricalBasics'
import { oldHouseLesson } from './oldHouse'
import { gfciAfciLesson } from './gfciAfci'
import titles from './path-titles.json'
import { LATER_DAYS } from './pathDays'
import { lesson1, lesson2, lesson3, lesson4, lesson5, INTROS } from './level1'

// "Learn Electricity in 30 Lessons": play as many as you like, in
// order. Finishing a lesson unlocks the next one (like Duolingo); the
// Daily Inspection (/daily) is the separate new-game-every-day pull.
//
// Titles and teasers live in path-titles.json. Add a lesson there AND
// here.
export const PATH_LENGTH = titles.length

const room = (lesson, id) => lesson.questions.find((q) => q.id === id)

// One entry per day, in order. `questions` is what Lesson plays.
// Lessons 1-5 are in the all-play format (level1.js). 6-30 are the
// older drafts until they're rewritten to docs/lesson-outlines.md.
const DAYS = [
  lesson1,
  lesson2,
  lesson3,
  lesson4,
  lesson5,
  [room(electricalBasicsLesson, 'garage')],
  gfciAfciLesson.questions,
  [room(electricalBasicsLesson, 'bedroom')],
  [room(oldHouseLesson, 'old-living')],
  [room(oldHouseLesson, 'old-bathroom')],
  [room(oldHouseLesson, 'old-basement')],
  ...LATER_DAYS,
]

export function pathDay(n) {
  const meta = titles.days[n - 1]
  const questions = DAYS[n - 1]
  if (!meta || !questions) return null
  return {
    id: `path-day-${n}`,
    day: n,
    title: `Lesson ${n}: ${meta.title}`,
    shortTitle: meta.title,
    teaser: meta.teaser,
    intro: INTROS[n],
    // Lesson 1's guide ring stays (it's the tutorial); later rooms find
    // their own way.
    questions: questions.map((q, i) => (n === 1 && i === 0 ? q : { ...q, guideHotspotId: undefined })),
  }
}

// ---------- this browser's place on the path ----------

const PATH_KEY = 'tradeu:path'

export function loadPath() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PATH_KEY) || 'null')
    if (parsed && typeof parsed.start === 'string' && Array.isArray(parsed.done)) return parsed
  } catch {
    // fall through
  }
  return null
}

export function savePath(path) {
  try {
    localStorage.setItem(PATH_KEY, JSON.stringify(path))
  } catch {
    // storage blocked: progress lasts for this visit only
  }
}

// The lesson to play next: the first one not done yet, or null when
// all of them are. Everything up to it is open; everything after is locked.
export function nextLesson(path) {
  for (let n = 1; n <= PATH_LENGTH; n++) if (!path.done.includes(n) && pathDay(n)) return n
  return null
}
