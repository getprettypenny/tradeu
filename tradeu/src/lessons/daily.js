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

// Saturdays are Inspection Day: two rooms back to back (today's and the
// next one in the rotation), worth double XP and two tools.
export function isInspectionDay(dateKey) {
  return new Date(`${dateKey}T12:00:00`).getDay() === 6
}

function dailyRoom(index, guided) {
  const room = rooms.find((q) => q.id === ROTATION[index % ROTATION.length])
  return { ...room, narrative: room.dailyNarrative ?? room.narrative, guideHotspotId: guided ? room.guideHotspotId : undefined }
}

// Today's lesson: one room, or two on Inspection Day. No guide ring and
// no tutorial copy: a room uses its `dailyNarrative` when it has one.
// `guided` keeps the first room's guide ring, for first-time players
// landing on /daily straight from an ad.
export function dailyLesson(dateKey, { guided = false } = {}) {
  const number = dailyNumber(dateKey)
  const inspectionDay = isInspectionDay(dateKey)
  const questions = [dailyRoom(number - 1, guided)]
  if (inspectionDay) questions.push(dailyRoom(number, false))
  return {
    id: 'daily',
    title: inspectionDay ? `Inspection Day #${number}` : `Daily Inspection #${number}`,
    number,
    inspectionDay,
    questions,
  }
}

// The toolbox key a cleared daily room earns: one per room per day.
export function dailyToolKey(dateKey, daily, question) {
  return question.id === daily.questions[0].id ? `daily:${dateKey}` : `daily:${dateKey}:${question.id}`
}
