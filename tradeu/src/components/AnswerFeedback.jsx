// The box under an answered quiz question, shared by QuizQuestion and
// WireQuestion. A wrong answer always names the right one first, so the
// explanation that follows makes sense either way.
const PRAISE = ['Nice!', "That's right!", 'You got it!', 'Exactly!', 'Nailed it!']

function praiseFor(id = '') {
  let h = 0
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return PRAISE[h % PRAISE.length]
}

export default function AnswerFeedback({ question, isCorrect, className = 'mt-4' }) {
  const right = question.options.find((o) => o.id === question.correctOptionId)
  return (
    <div
      className={`${className} rounded-xl p-4 text-sm`}
      style={{
        background: isCorrect ? 'var(--green-soft)' : 'var(--red-soft)',
        color: isCorrect ? 'var(--green)' : 'var(--red)',
        border: `1px solid ${isCorrect ? 'var(--green)' : 'var(--red)'}`,
      }}
    >
      <p className="font-bold mb-1">
        {isCorrect ? `✅ ${praiseFor(question.id)}` : `❌ Not quite. The answer is: ${right?.label ?? ''}`}
      </p>
      <p style={{ color: 'var(--ink)' }}>{question.explanation}</p>
      {question.code && (
        <div className="text-xs font-semibold uppercase tracking-wide mt-1.5" style={{ color: 'inherit', opacity: 0.7 }}>
          {question.code}
        </div>
      )}
    </div>
  )
}
