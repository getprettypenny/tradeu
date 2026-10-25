// The collectible toolbox. Tools come in a fixed order, one per earn:
// clearing a room for the first time ('room:<id>'), finishing a day's
// Daily Inspection ('daily:<date>'), or hitting a streak milestone
// ('streak:<days>'). Each key earns at most once, so replaying a room
// never pays out twice. Per-browser, like the rest of lib/progress.js.
export const TOOLS = [
  { id: 'screwdriver', emoji: '🪛', name: 'Screwdriver' },
  { id: 'outlet-tester', emoji: '🔌', name: 'Outlet tester' },
  { id: 'safety-glasses', emoji: '🥽', name: 'Safety glasses' },
  { id: 'flashlight', emoji: '🔦', name: 'Flashlight' },
  { id: 'work-gloves', emoji: '🧤', name: 'Work gloves' },
  { id: 'tape-measure', emoji: '📏', name: 'Tape measure' },
  { id: 'pliers', emoji: '🗜️', name: 'Pliers' },
  { id: 'hammer', emoji: '🔨', name: 'Hammer' },
  { id: 'drywall-saw', emoji: '🪚', name: 'Drywall saw' },
  { id: 'wrench', emoji: '🔧', name: 'Wrench' },
  { id: 'ladder', emoji: '🪜', name: 'Ladder' },
  { id: 'hard-hat', emoji: '⛑️', name: 'Hard hat' },
]

// Streak lengths that earn a bonus tool on top of the daily one.
export const STREAK_MILESTONES = [3, 7, 14, 30]

const TOOLBOX_KEY = 'tradeu:toolbox'

function loadKeys() {
  try {
    const parsed = JSON.parse(localStorage.getItem(TOOLBOX_KEY) || '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

// The tools collected so far, in the order they were earned.
export function loadTools() {
  return TOOLS.slice(0, loadKeys().length)
}

// Earns the next tool for `key`. Returns { tool, count } when it's new,
// or null if the key already paid out or every tool is collected.
export function earnTool(key) {
  const keys = loadKeys()
  if (keys.includes(key) || keys.length >= TOOLS.length) return null
  keys.push(key)
  try {
    localStorage.setItem(TOOLBOX_KEY, JSON.stringify(keys))
  } catch {
    // storage blocked: still celebrate this one, it just won't persist
  }
  return { tool: TOOLS[keys.length - 1], count: keys.length }
}
