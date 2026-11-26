import { electricalBasicsLesson } from './electricalBasics'
import { oldHouseLesson } from './oldHouse'
import { knowYourWiresLesson } from './knowYourWires'
import { gfciAfciLesson } from './gfciAfci'
import { daysBetween } from '../lib/progress'
import titles from './path-titles.json'
import { LATER_DAYS } from './pathDays'

// "30 Days of Electricity": a drip course anyone can start any day.
// Day 1 is the day they start; each new day unlocks one lesson, and the
// morning email (aws/daily-email) links to it. Missed days stay open to
// catch up, but nothing unlocks early: the daily pull is the point.
//
// Titles and teasers live in path-titles.json so the email Lambda
// can use the same ones. Add a day there AND here; DAYS only needs to
// stay about a week ahead of the earliest player.
export const PATH_LENGTH = titles.length

const room = (lesson, id) => lesson.questions.find((q) => q.id === id)

// Day 2: new quiz. Arithmetic only, no code rules.
const voltsAmpsWatts = [
  {
    id: 'vaw-water',
    type: 'quiz',
    jobLabel: 'Volts, Amps & Watts',
    narrative: 'Think of electricity like water in a hose. Volts are the pressure.',
    prompt: 'So what are amps?',
    options: [
      { id: 'flow', label: 'How much is flowing' },
      { id: 'pressure', label: 'How hard it pushes' },
      { id: 'hose', label: 'How big the hose is' },
      { id: 'distance', label: 'How far it travels' },
    ],
    correctOptionId: 'flow',
    explanation: 'Amps measure how much current is flowing. Volts are the push behind it.',
  },
  {
    id: 'vaw-formula',
    type: 'quiz',
    jobLabel: 'Volts, Amps & Watts',
    narrative: 'Watts are the total power: pressure and flow together.',
    prompt: 'How do you get watts?',
    options: [
      { id: 'multiply', label: 'Volts × amps' },
      { id: 'add', label: 'Volts + amps' },
      { id: 'divide', label: 'Volts ÷ amps' },
      { id: 'subtract', label: 'Volts − amps' },
    ],
    correctOptionId: 'multiply',
    explanation: 'Watts = volts × amps. Electricians use this one every day.',
  },
  {
    id: 'vaw-microwave',
    type: 'quiz',
    jobLabel: 'Do the Math',
    narrative: 'A 1,200-watt microwave is plugged into a 120-volt outlet.',
    prompt: 'How many amps does it draw?',
    options: [
      { id: '1', label: '1 amp' },
      { id: '10', label: '10 amps' },
      { id: '120', label: '120 amps' },
      { id: '1200', label: '1,200 amps' },
    ],
    correctOptionId: '10',
    explanation: 'Amps = watts ÷ volts. 1,200 ÷ 120 = 10 amps.',
  },
  {
    id: 'vaw-circuit',
    type: 'quiz',
    jobLabel: 'Do the Math',
    narrative: 'Most bedroom outlets are on a 15-amp, 120-volt circuit.',
    prompt: 'About how many watts can that circuit deliver before the breaker trips?',
    options: [
      { id: '135', label: '135 watts' },
      { id: '800', label: '800 watts' },
      { id: '1800', label: '1,800 watts' },
      { id: '15000', label: '15,000 watts' },
    ],
    correctOptionId: '1800',
    explanation: '15 amps × 120 volts = 1,800 watts. Tomorrow: what happens when you go over.',
  },
]

// Day 4: new quiz. The one code rule here (14-gauge copper on at most a
// 15-amp breaker, 12-gauge on 20) is the NEC's small-conductor rule.
const whyBreakersTrip = [
  {
    id: 'breaker-protects',
    type: 'quiz',
    jobLabel: 'Why Breakers Trip',
    narrative: 'Every circuit in a house starts at a breaker in the panel.',
    prompt: 'What is a breaker mainly protecting?',
    options: [
      { id: 'wire', label: 'The wire in the wall, from overheating' },
      { id: 'device', label: 'Whatever you plug in' },
      { id: 'bill', label: 'Your electric bill' },
      { id: 'outlet', label: 'The outlet cover' },
    ],
    correctOptionId: 'wire',
    explanation: 'Too much current heats the wire. The breaker shuts it off before the wire gets hot enough to start a fire.',
  },
  {
    id: 'breaker-overload',
    type: 'quiz',
    jobLabel: 'Why Breakers Trip',
    narrative: 'A 1,500-watt space heater and a 1,200-watt microwave run on the same 15-amp circuit. Click. Everything goes dark.',
    prompt: 'What happened?',
    options: [
      { id: 'overload', label: 'Overload: 22.5 amps on a 15-amp circuit' },
      { id: 'short', label: 'A short circuit in the heater' },
      { id: 'broken', label: 'The breaker is worn out' },
      { id: 'surge', label: 'A power surge from the street' },
    ],
    correctOptionId: 'overload',
    explanation: '1,500 + 1,200 = 2,700 watts. ÷ 120 volts = 22.5 amps. Way over 15, so the breaker did its job.',
  },
  {
    id: 'breaker-upsize',
    type: 'quiz',
    jobLabel: 'The Dangerous Fix',
    narrative: "The homeowner is tired of it tripping. The circuit is wired with 14-gauge copper. They want to swap in a 20-amp breaker.",
    prompt: 'Can they?',
    options: [
      { id: 'no', label: 'No. 14-gauge wire is limited to a 15-amp breaker' },
      { id: 'yes', label: 'Yes, a bigger breaker just trips less' },
      { id: 'maybe', label: 'Yes, as long as it’s the same brand' },
      { id: 'tape', label: 'Yes, if they wrap the wire in tape' },
    ],
    correctOptionId: 'no',
    explanation: 'The wire sets the breaker size. 14-gauge copper gets 15 amps max; 20 amps needs 12-gauge. A bigger breaker lets the wire overheat.',
  },
  {
    id: 'breaker-test',
    type: 'quiz',
    jobLabel: 'Safety First',
    narrative: 'You flipped the breaker off to replace an outlet.',
    prompt: 'What do you do before touching any wires?',
    options: [
      { id: 'test', label: 'Test them with a voltage tester' },
      { id: 'touch', label: 'Touch them quickly to check' },
      { id: 'wait', label: 'Wait 5 minutes' },
      { id: 'nothing', label: 'Nothing, the breaker is off' },
    ],
    correctOptionId: 'test',
    explanation: 'Panels get mislabeled. Always test before you touch. Electricians call it "test before touch."',
  },
]

const bathroom = room(electricalBasicsLesson, 'bathroom')

// One entry per day, in order. `questions` is what Lesson plays.
const DAYS = [
  [
    {
      ...bathroom,
      jobLabel: 'Day 1 on the job: Bathroom',
      narrative: 'You just landed your first electrical job! Check your work. Start here: tap the outlet next to the sink.',
    },
  ],
  voltsAmpsWatts,
  [room(electricalBasicsLesson, 'kitchen')],
  whyBreakersTrip,
  knowYourWiresLesson.questions,
  [room(electricalBasicsLesson, 'garage')],
  gfciAfciLesson.questions,
  [room(electricalBasicsLesson, 'bedroom')],
  [room(oldHouseLesson, 'old-living')],
  [room(oldHouseLesson, 'old-bathroom')],
  [room(oldHouseLesson, 'old-basement')],
  ...LATER_DAYS,
]

// How many days have content right now (≤ PATH_LENGTH).
export const PATH_READY = DAYS.length

export function pathDay(n) {
  const meta = titles.days[n - 1]
  const questions = DAYS[n - 1]
  if (!meta || !questions) return null
  return {
    id: `path-day-${n}`,
    day: n,
    title: `Day ${n}: ${meta.title}`,
    shortTitle: meta.title,
    teaser: meta.teaser,
    // Day 1's guide ring stays (it's the tutorial); later rooms find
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

// Shifts a YYYY-MM-DD key by `days`.
export function shiftDate(dateKey, days) {
  const d = new Date(`${dateKey}T12:00:00`)
  d.setDate(d.getDate() + days)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// The newest day unlocked for someone who started on `start`.
export function unlockedDay(start, today) {
  return Math.min(PATH_LENGTH, daysBetween(start, today) + 1)
}
