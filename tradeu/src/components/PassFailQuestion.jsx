import AnswerFeedback from './AnswerFeedback'

// "Pass or Fail": the player is the inspector. A setup card (a few
// emoji plus one line), two big stamps, then the answer that teaches.
// Question shape (see lessons/games.js `passFail`):
//   { type: 'quiz', interaction: 'passfail', scene: ['🚰', '🔌'], setup,
//     options: [pass, fail], correctOptionId, explanation }
export default function PassFailQuestion({ question, selectedOptionId, onSelect }) {
  const answered = selectedOptionId !== null
  const isCorrect = selectedOptionId === question.correctOptionId
  const stamped = question.options.find((o) => o.id === selectedOptionId)

  return (
    <div className="flex flex-col">
      <div
        className="relative rounded-2xl px-4 pt-3 pb-5 overflow-hidden"
        style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
      >
        <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-widest" style={{ color: 'var(--ink-3)' }}>
          <span>Inspection</span>
          <span>☐ Pass ☐ Fail</span>
        </div>
        <div className="text-5xl text-center my-4 tracking-widest select-none" aria-hidden="true">
          {question.scene.join(' ')}
        </div>
        <p className="text-base font-semibold text-center" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
          {question.setup}
        </p>
        {stamped && (
          <div
            className="stamp absolute right-3 top-8 px-3 py-1 text-xl font-black uppercase tracking-widest rounded-md"
            style={{
              color: stamped.id === 'pass' ? 'var(--green)' : 'var(--red)',
              border: `4px solid ${stamped.id === 'pass' ? 'var(--green)' : 'var(--red)'}`,
              background: 'color-mix(in srgb, var(--surface) 80%, transparent)',
            }}
          >
            {stamped.id === 'pass' ? 'Passed' : 'Failed'}
          </div>
        )}
      </div>

      <h2 className="text-lg font-semibold mt-4 mb-3 text-center" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
        {question.prompt}
      </h2>
      <div className="grid grid-cols-2 gap-3">
        {question.options.map((o) => {
          const pass = o.id === 'pass'
          const tone = pass ? 'var(--green)' : 'var(--red)'
          const dim = answered && o.id !== selectedOptionId && o.id !== question.correctOptionId
          return (
            <button
              key={o.id}
              type="button"
              disabled={answered}
              onClick={() => onSelect(o.id)}
              className="rounded-2xl py-4 text-lg font-bold transition-transform active:scale-95"
              style={{
                border: `3px solid ${tone}`,
                color: tone,
                background: answered && o.id === question.correctOptionId ? `color-mix(in srgb, ${tone} 15%, transparent)` : 'transparent',
                opacity: dim ? 0.35 : 1,
              }}
            >
              {pass ? '✅ Pass' : '❌ Fail'}
            </button>
          )
        })}
      </div>

      {answered && <AnswerFeedback question={question} isCorrect={isCorrect} />}
    </div>
  )
}
