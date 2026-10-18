export default function ComboOrder({ lesson, questionIndex, streak }) {
  return (
    <div className="mb-3 rounded-xl px-3 py-2" style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[10px] font-bold uppercase tracking-[0.16em]" style={{ color: 'var(--yellow)' }}>
          Customer job ticket
        </p>
        {streak > 1 && <p className="text-xs font-bold" style={{ color: 'var(--yellow-bright)' }}>COMBO x{streak}</p>}
      </div>
      <p className="text-xs mt-1" style={{ color: 'var(--ink-2)' }}>{lesson.title} · {lesson.questions.length} actions</p>
      <div className="flex gap-1.5 mt-2" aria-label={`Ticket step ${questionIndex + 1} of ${lesson.questions.length}`}>
        {lesson.questions.map((question, index) => (
          <div key={question.id} className="h-1.5 flex-1 rounded-full" style={{ background: index <= questionIndex ? 'var(--yellow)' : 'var(--border)' }} />
        ))}
      </div>
    </div>
  )
}
