import { loadXp, saveXp } from './progress'

// The career ladder: XP moves a player up the same path a real
// electrician walks, helper -> apprentice years -> journeyman -> master.
// Thresholds are game pacing, not real hours: the 4 lessons are worth
// 200 XP, and a daily room 20-30, so a daily player makes Journeyman in
// about a month.
export const RANKS = [
  { xp: 0, title: 'Helper' },
  { xp: 50, title: '1st-year Apprentice' },
  { xp: 150, title: '2nd-year Apprentice' },
  { xp: 300, title: '3rd-year Apprentice' },
  { xp: 500, title: '4th-year Apprentice' },
  { xp: 800, title: 'Journeyman' },
  { xp: 1200, title: 'Master Electrician' },
]

export const XP_LESSON = 50
export const XP_DAILY_ROOM = 20
export const XP_DAILY_PERFECT = 10

// { rank, next, toNext, progress } for a given XP total. `next` is null
// at the top rank; `progress` is 0-1 through the current rank.
export function rankFor(xp) {
  let i = 0
  while (i + 1 < RANKS.length && xp >= RANKS[i + 1].xp) i++
  const rank = RANKS[i]
  const next = RANKS[i + 1] ?? null
  return {
    rank,
    next,
    toNext: next ? next.xp - xp : 0,
    progress: next ? (xp - rank.xp) / (next.xp - rank.xp) : 1,
  }
}

// Adds XP and saves it. Returns the new total, and the new rank when
// this award crossed into one (null otherwise).
export function addXp(amount) {
  const before = loadXp()
  const xp = before + amount
  saveXp(xp)
  const was = rankFor(before).rank
  const now = rankFor(xp).rank
  return { xp, promotedTo: now === was ? null : now }
}

// XP for a finished daily: per room, plus a bonus for finding every
// violation without "Show me".
export function dailyXp(rooms, score) {
  return rooms * XP_DAILY_ROOM + (score && score.correct === score.total ? XP_DAILY_PERFECT : 0)
}
