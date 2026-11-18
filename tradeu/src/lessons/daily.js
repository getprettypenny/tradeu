import { electricalBasicsLesson } from './electricalBasics'
import { oldHouseLesson } from './oldHouse'
import { daysBetween } from '../lib/progress'

// One room a day, the same room for everyone on the same calendar day
// (Wordle-style), so results are comparable and shareable. Day 1 is
// the day this shipped. The rotation repeats once it runs out, so add
// rooms here as they're built.
const FIRST_DAY = '2026-10-24'
const ROTATION = ['old-basement', 'garage', 'old-living', 'kitchen', 'old-bathroom', 'bedroom', 'bathroom']

const rooms = [...electricalBasicsLesson.questions, ...oldHouseLesson.questions]

export function dailyNumber(dateKey) {
  return Math.max(1, daysBetween(FIRST_DAY, dateKey) + 1)
}

// A one-room lesson for the given day. No guide ring and no tutorial
// copy: the room uses its `dailyNarrative` when it has one. `guided`
// keeps the room's guide ring, for first-time players landing on
// /daily straight from an ad.
export function dailyLesson(dateKey, { guided = false } = {}) {
  const number = dailyNumber(dateKey)
  const room = rooms.find((q) => q.id === ROTATION[(number - 1) % ROTATION.length])
  return {
    id: 'daily',
    title: `Daily Inspection #${number}`,
    number,
    questions: [{ ...room, narrative: room.dailyNarrative ?? room.narrative, guideHotspotId: guided ? room.guideHotspotId : undefined }],
  }
}
