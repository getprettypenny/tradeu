// Builders for the lesson game types, so lesson files read like the
// outline (docs/lesson-outlines.md). Every step is a game; the teaching
// lives in `explanation`, shown after the tap, in plain English.
// Game types get a small label (Pass or Fail, Sort It, Tap It,
// Electrician Math, On the Job) so players know what to do; plain
// guesses and review questions get none (never "warm-up"). `praise`
// picks the cheer a right answer gets (components/AnswerFeedback).

const opts = (pairs) => pairs.map(([id, label]) => ({ id, label }))

// Guess: multiple choice. Pass `visual` to show a picture above it
// (default none).
export const guess = (id, jobLabel, narrative, prompt, options, correctOptionId, explanation, extra = {}) => ({
  id,
  type: 'quiz',
  jobLabel,
  narrative,
  prompt,
  options: opts(options),
  correctOptionId,
  explanation,
  visual: false,
  ...extra,
})

// Math is a guess with numbers; its own builder keeps lessons readable.
export const math = (id, narrative, prompt, options, correctOptionId, explanation) =>
  guess(id, 'Electrician Math', narrative, prompt, options, correctOptionId, explanation, { praise: 'math' })

// On the job: a customer situation that pulls the lesson together.
export const onTheJob = (id, narrative, prompt, options, correctOptionId, explanation) =>
  guess(id, 'On the Job', narrative, prompt, options, correctOptionId, explanation, { praise: 'job' })

// Pass or Fail: the player stamps a setup like an inspector.
export const passFail = (id, scene, setup, verdict, explanation) => ({
  id,
  type: 'quiz',
  interaction: 'passfail',
  jobLabel: 'Pass or Fail',
  narrative: 'You’re the inspector.',
  prompt: 'Pass or fail?',
  praise: 'inspect',
  scene,
  setup,
  options: opts([
    ['pass', 'Pass'],
    ['fail', 'Fail'],
  ]),
  correctOptionId: verdict,
  explanation,
})

// Sort it: items are [id, emoji, label, groupId].
export const sortIt = (id, narrative, prompt, groups, items, explanation) => ({
  id,
  type: 'quiz',
  interaction: 'sort',
  jobLabel: 'Sort It',
  narrative: narrative || 'Tap the right group for each card.',
  prompt,
  groups: groups.map(([gid, label]) => ({ id: gid, label })),
  items: items.map(([iid, emoji, label, group]) => ({ id: iid, emoji, label, group })),
  options: opts([
    ['all', 'All sorted right'],
    ['some', 'Some sorted wrong'],
  ]),
  correctOptionId: 'all',
  explanation,
})

// Tap it: `picture` is a components/pictures component whose targets
// use the option ids.
export const tapIt = (id, narrative, prompt, picture, options, correctOptionId, explanation) => ({
  id,
  type: 'quiz',
  interaction: 'tap',
  jobLabel: 'Tap It',
  praise: 'tap',
  narrative,
  prompt,
  picture,
  options: opts(options),
  correctOptionId,
  explanation,
})

// Tap the wire (components/WireQuestion): `colors` are four of WIRES.
const WIRES = {
  black: { label: 'Black', color: '#1A1A1A' },
  white: { label: 'White', color: '#DCD5C4' },
  green: { label: 'Green', color: 'var(--green)' },
  bare: { label: 'Bare copper', color: '#B5824B' },
  red: { label: 'Red', color: 'var(--red)' },
}
export const wire = (id, narrative, prompt, colors, correctOptionId, explanation) => ({
  id,
  type: 'quiz',
  interaction: 'wires',
  jobLabel: 'Tap It',
  praise: 'tap',
  narrative,
  prompt,
  options: colors.map((c) => ({ id: c, label: WIRES[c].label, shortLabel: WIRES[c].label.split(' ')[0], color: WIRES[c].color })),
  correctOptionId,
  explanation,
})
