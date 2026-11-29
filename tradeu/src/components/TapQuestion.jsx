import AnswerFeedback from './AnswerFeedback'

// "Tap it": tap the right part of a picture. The picture component
// (components/pictures/*) draws the targets, one per option id, and
// calls `pick(id)`; `state(id)` says how to color a target once answered.
// Question shape (see lessons/games.js `tapIt`):
//   { type: 'quiz', interaction: 'tap', picture: Component, options, correctOptionId, explanation }
export default function TapQuestion({ question, selectedOptionId, onSelect }) {
  const answered = selectedOptionId !== null
  const isCorrect = selectedOptionId === question.correctOptionId
  const Picture = question.picture
  const state = (id) =>
    !answered ? 'idle' : id === question.correctOptionId ? 'right' : id === selectedOptionId ? 'wrong' : 'idle'

  return (
    <div className="flex flex-col">
      <h2 className="text-lg font-semibold mb-2 text-center" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
        {question.prompt}
      </h2>
      <Picture pick={(id) => !answered && onSelect(id)} state={state} answered={answered} />
      {answered && <AnswerFeedback question={question} isCorrect={isCorrect} className="mt-2" />}
    </div>
  )
}

// Shared by the pictures: a tappable target with a keyboard path and an
// answered ring. `children` draws the part itself.
export function Target({ id, label, pick, state, answered, cx, cy, r = 20, children }) {
  const ring = { right: 'var(--green)', wrong: 'var(--red)', idle: 'transparent' }[state(id)]
  return (
    <g
      onClick={() => pick(id)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          pick(id)
        }
      }}
      role="button"
      tabIndex={answered ? -1 : 0}
      aria-label={label}
      style={{ cursor: answered ? 'default' : 'pointer' }}
    >
      {children}
      <circle cx={cx} cy={cy} r={r} fill="transparent" stroke={ring} strokeWidth="4" />
    </g>
  )
}
