// Tracks which lessons the player has finished, persisted per-browser
// so unlocked lessons stay unlocked across visits. Every access is
// guarded: localStorage can throw (private browsing, disabled site
// data) and should never break the app when it does.
const STORAGE_KEY = 'tradeu:completed-lessons'

export function loadCompletedLessonIds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveCompletedLessonIds(ids) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids))
  } catch {
    // storage unavailable, progress just won't persist this session
  }
}

// Lifetime lightning-bolt count: one per correct answer, across every
// lesson and every replay. Same guarded persistence pattern as above.
const BOLTS_KEY = 'tradeu:bolts'

export function loadBolts() {
  try {
    const raw = localStorage.getItem(BOLTS_KEY)
    const n = raw ? Number(raw) : 0
    return Number.isFinite(n) && n >= 0 ? n : 0
  } catch {
    return 0
  }
}

export function saveBolts(count) {
  try {
    localStorage.setItem(BOLTS_KEY, String(count))
  } catch {
    // storage unavailable, bolt count just won't persist this session
  }
}

const XP_KEY = 'tradeu:xp'

export function loadXp() {
  try {
    const n = Number(localStorage.getItem(XP_KEY))
    return Number.isFinite(n) && n >= 0 ? n : 0
  } catch {
    return 0
  }
}

export function saveXp(count) {
  try {
    localStorage.setItem(XP_KEY, String(count))
  } catch {
    // storage unavailable, XP just won't persist this session
  }
}

// Whether this browser has already handed over a lead (name + email,
// at minimum) through ANY of the three capture surfaces: the landing
// page form, the /play signup card, or the /challenge capture sheet.
// Shared across all three so submitting once means none of them ask
// again.
const LEAD_CAPTURED_KEY = 'tradeu:lead-captured'

export function loadLeadCaptured() {
  try {
    return localStorage.getItem(LEAD_CAPTURED_KEY) === 'true'
  } catch {
    return false
  }
}

export function saveLeadCaptured() {
  try {
    localStorage.setItem(LEAD_CAPTURED_KEY, 'true')
  } catch {
    // storage unavailable, will just be asked again next visit
  }
}

// How many room-inspection scenes this browser has ever loaded. The
// bright onboarding ping on hotspots (see Hotspot.jsx) only shows for
// someone's first few rooms ever -- past that they've gotten the idea,
// and a strong pulse forever would just be visual noise for returning
// players.
const ROOMS_SEEN_KEY = 'tradeu:rooms-seen'

export function loadRoomsSeen() {
  try {
    const n = Number(localStorage.getItem(ROOMS_SEEN_KEY))
    return Number.isFinite(n) && n >= 0 ? n : 0
  } catch {
    return 0
  }
}

export function recordRoomSeen() {
  try {
    const next = loadRoomsSeen() + 1
    localStorage.setItem(ROOMS_SEEN_KEY, String(next))
    return next
  } catch {
    return loadRoomsSeen()
  }
}

// Daily play streak, Duolingo-style: consecutive calendar days with at
// least one completed lesson or Daily Inspection. Playing again the same
// day doesn't add to it. Dates are stored as plain YYYY-MM-DD strings
// (local calendar day, not a timestamp) so the comparison is just
// string/day-count math, no timezone-aware parsing.
//
// Streak freezes: everyone starts with one, and every 7th streak day
// earns another (max 2). Missed days are covered by freezes when there
// are enough of them; otherwise the streak starts over at 1.
const STREAK_KEY = 'tradeu:streak'
const LAST_PLAYED_KEY = 'tradeu:last-played-date'
const FREEZES_KEY = 'tradeu:streak-freezes'
const PLAYED_DAYS_KEY = 'tradeu:played-days'
const MAX_FREEZES = 2
const FREEZE_EVERY = 7

export function todayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function daysBetween(a, b) {
  const msPerDay = 24 * 60 * 60 * 1000
  return Math.round((new Date(b) - new Date(a)) / msPerDay)
}

export function loadStreak() {
  try {
    const n = Number(localStorage.getItem(STREAK_KEY))
    return Number.isFinite(n) && n > 0 ? n : 0
  } catch {
    return 0
  }
}

function loadFreezes() {
  try {
    const raw = localStorage.getItem(FREEZES_KEY)
    if (raw === null) return 1
    const n = Number(raw)
    return Number.isFinite(n) && n >= 0 ? Math.min(n, MAX_FREEZES) : 1
  } catch {
    return 1
  }
}

function loadPlayedDays() {
  try {
    const parsed = JSON.parse(localStorage.getItem(PLAYED_DAYS_KEY) || '[]')
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function recordPlaySession() {
  try {
    const today = todayKey()
    const lastPlayed = localStorage.getItem(LAST_PLAYED_KEY)
    const prevStreak = loadStreak()
    let freezes = loadFreezes()

    let nextStreak
    if (!lastPlayed) {
      nextStreak = 1
    } else if (lastPlayed === today) {
      nextStreak = prevStreak || 1
    } else {
      const missed = daysBetween(lastPlayed, today) - 1
      if (missed <= 0) {
        nextStreak = prevStreak + 1
      } else if (missed <= freezes) {
        freezes -= missed
        nextStreak = prevStreak + 1
      } else {
        nextStreak = 1
      }
    }
    if (nextStreak > prevStreak && nextStreak % FREEZE_EVERY === 0) {
      freezes = Math.min(MAX_FREEZES, freezes + 1)
    }

    const playedDays = loadPlayedDays()
    if (!playedDays.includes(today)) playedDays.push(today)

    localStorage.setItem(LAST_PLAYED_KEY, today)
    localStorage.setItem(STREAK_KEY, String(nextStreak))
    localStorage.setItem(FREEZES_KEY, String(freezes))
    localStorage.setItem(PLAYED_DAYS_KEY, JSON.stringify(playedDays.slice(-30)))
    return nextStreak
  } catch {
    return loadStreak()
  }
}

// What the home screen shows: the streak as it stands today (0 once
// it's broken beyond what the freezes can cover), whether today's
// counted yet, freezes left, and the last 7 days for the week strip.
export function loadStreakStatus() {
  const today = todayKey()
  const freezes = loadFreezes()
  let days = loadStreak()
  let lastPlayed = null
  try {
    lastPlayed = localStorage.getItem(LAST_PLAYED_KEY)
  } catch {
    // no storage: no streak
  }
  if (!lastPlayed) days = 0
  else if (daysBetween(lastPlayed, today) - 1 > freezes) days = 0

  const played = loadPlayedDays()
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    const key = todayKey(d)
    return { key, label: 'SMTWTFS'[d.getDay()], played: played.includes(key), isToday: key === today }
  })
  return { days, playedToday: lastPlayed === today, freezes, week }
}

// One result per calendar day for the Daily Inspection, kept for the
// last 30 days: { 'YYYY-MM-DD': { correct, total } }.
const DAILY_RESULTS_KEY = 'tradeu:daily-results'

function loadDailyResults() {
  try {
    const parsed = JSON.parse(localStorage.getItem(DAILY_RESULTS_KEY) || '{}')
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

export function loadDailyResult(dateKey) {
  return loadDailyResults()[dateKey] ?? null
}

export function saveDailyResult(dateKey, result) {
  try {
    const results = { ...loadDailyResults(), [dateKey]: result }
    const keep = Object.keys(results).sort().slice(-30)
    localStorage.setItem(DAILY_RESULTS_KEY, JSON.stringify(Object.fromEntries(keep.map((k) => [k, results[k]]))))
  } catch {
    // storage unavailable, today's result just won't persist
  }
}

// Which ad intro this browser plays: the modern 3 rooms or the Old
// House rooms, split 50/50 on first visit and then kept, so a returning
// visitor never switches mid-test.
const INTRO_VARIANT_KEY = 'tradeu:intro-variant'

export function loadIntroVariant() {
  try {
    const saved = localStorage.getItem(INTRO_VARIANT_KEY)
    if (saved === 'modern' || saved === 'old-house') return saved
    const picked = Math.random() < 0.5 ? 'modern' : 'old-house'
    localStorage.setItem(INTRO_VARIANT_KEY, picked)
    return picked
  } catch {
    return 'modern'
  }
}

// Who the player said they are on the intro's welcome screen: 'diy',
// 'hobby', 'student', or 'skip'. Null until they've picked.
const PERSONA_KEY = 'tradeu:persona'

export function loadPersona() {
  try {
    return localStorage.getItem(PERSONA_KEY)
  } catch {
    return null
  }
}

export function savePersona(persona) {
  try {
    localStorage.setItem(PERSONA_KEY, persona)
  } catch {
    // storage blocked: the welcome just shows again next visit
  }
}

// Everything beyond lessons/bolts/xp that an account should carry to a
// new device: the toolbox, the streak and its history, daily results,
// the persona pick, and the 30-lesson path. Synced as one `extras` JSON blob (raw
// localStorage strings keyed by storage key) in player_progress.
const TOOLBOX_STORAGE_KEY = 'tradeu:toolbox'
const PATH_STORAGE_KEY = 'tradeu:path' // the 30 lessons (lessons/path.js)
const STREAK_GROUP = [STREAK_KEY, LAST_PLAYED_KEY, FREEZES_KEY]

export function snapshotExtras() {
  const keys = [TOOLBOX_STORAGE_KEY, ...STREAK_GROUP, PLAYED_DAYS_KEY, DAILY_RESULTS_KEY, PERSONA_KEY, PATH_STORAGE_KEY]
  const out = {}
  try {
    for (const k of keys) {
      const v = localStorage.getItem(k)
      if (v !== null) out[k] = v
    }
  } catch {
    // no storage: nothing to send
  }
  return out
}

function parseJson(raw, fallback) {
  try {
    const v = JSON.parse(raw ?? '')
    return v ?? fallback
  } catch {
    return fallback
  }
}

// Merges an account's extras into this browser without losing anything
// either side has: toolbox and played days are unioned, daily results
// combined, and the streak taken from whichever side played last.
export function mergeExtras(remote) {
  if (!remote || typeof remote !== 'object') return
  try {
    const local = snapshotExtras()

    const toolbox = [...new Set([...parseJson(local[TOOLBOX_STORAGE_KEY], []), ...parseJson(remote[TOOLBOX_STORAGE_KEY], [])])]
    if (toolbox.length) localStorage.setItem(TOOLBOX_STORAGE_KEY, JSON.stringify(toolbox))

    const days = [...new Set([...parseJson(local[PLAYED_DAYS_KEY], []), ...parseJson(remote[PLAYED_DAYS_KEY], [])])].sort()
    if (days.length) localStorage.setItem(PLAYED_DAYS_KEY, JSON.stringify(days.slice(-30)))

    const results = { ...parseJson(remote[DAILY_RESULTS_KEY], {}), ...parseJson(local[DAILY_RESULTS_KEY], {}) }
    if (Object.keys(results).length) localStorage.setItem(DAILY_RESULTS_KEY, JSON.stringify(results))

    const remoteLast = remote[LAST_PLAYED_KEY] ?? ''
    const localLast = local[LAST_PLAYED_KEY] ?? ''
    if (remoteLast > localLast) {
      for (const k of STREAK_GROUP) if (remote[k] !== undefined) localStorage.setItem(k, remote[k])
    }

    const localPath = parseJson(local[PATH_STORAGE_KEY], null)
    const remotePath = parseJson(remote[PATH_STORAGE_KEY], null)
    if (remotePath && Array.isArray(remotePath.done)) {
      const done = [...new Set([...(localPath?.done ?? []), ...remotePath.done])].sort((a, b) => a - b)
      const starts = [localPath?.start, remotePath.start].filter((d) => typeof d === 'string').sort()
      localStorage.setItem(PATH_STORAGE_KEY, JSON.stringify({ start: starts[0] ?? '', done }))
    }

    if (!local[PERSONA_KEY] && remote[PERSONA_KEY]) localStorage.setItem(PERSONA_KEY, remote[PERSONA_KEY])
  } catch {
    // storage blocked: keep what this browser has
  }
}
