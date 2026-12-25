import { useState } from 'react'
import { playFound } from '../lib/sound'

// "Sort it": cards come one at a time and the player taps which group
// each belongs in. Each tap shows right or wrong straight away; once the
// last card is sorted, Lesson gets the answer ('all' when every card was
// right, so it scores like any other question) and the explanation shows.
// Cards are dealt in a random order, never a strict back-and-forth
// between the two groups: players spotted that and stopped reading.
// Question shape (see lessons/games.js `sortIt`):
//   { type: 'quiz', interaction: 'sort', groups: [{ id, label }] x2,
//     items: [{ id, label, emoji, group }], correctOptionId: 'all', explanation }
const alternates = (items) => items.every((item, i) => i === 0 || item.group !== items[i - 1].group)

function deal(items) {
  const cards = [...items]
  // Capped so a set that can only alternate (say, two cards) still deals.
  for (let tries = 0; tries < 20; tries++) {
    for (let i = cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[cards[i], cards[j]] = [cards[j], cards[i]]
    }
    if (!alternates(cards)) break
  }
  return cards
}

export default function SortQuestion({ question, selectedOptionId, onSelect }) {
  const [items] = useState(() => deal(question.items)) // one deal per showing
  const [placed, setPlaced] = useState([]) // [{ item, group, right }]
  const done = selectedOptionId !== null
  const current = items[placed.length]
  const rightCount = placed.filter((p) => p.right).length

  function place(groupId) {
    if (!current || done) return
    const right = current.group === groupId
    if (right) playFound()
    const next = [...placed, { item: current, group: groupId, right }]
    setPlaced(next)
    if (next.length === question.items.length) {
      onSelect(next.every((p) => p.right) ? 'all' : 'some')
    }
  }

  return (
    <div className="flex flex-col">
      <h2 className="text-lg font-semibold mb-3" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
        {question.prompt}
      </h2>

      {current && !done && (
        <div
          key={current.id}
          className="pop-in rounded-2xl px-4 py-5 mb-3 text-center"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
        >
          {current.emoji && <div className="text-4xl mb-1" aria-hidden="true">{current.emoji}</div>}
          <p className="text-base font-semibold">{current.label}</p>
          <p className="text-[11px] mt-1" style={{ color: 'var(--ink-3)' }}>
            {placed.length + 1} of {question.items.length}
          </p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        {question.groups.map((g) => (
          <div key={g.id} className="flex flex-col gap-2">
            <button
              type="button"
              disabled={done}
              onClick={() => place(g.id)}
              className="rounded-xl py-3 px-2 text-sm font-bold transition-transform active:scale-95"
              style={{
                background: done ? 'var(--surface-2)' : 'var(--yellow)',
                color: done ? 'var(--ink)' : '#090b0e',
              }}
            >
              {g.label}
            </button>
            <ul className="flex flex-col gap-1.5 min-h-[2rem]">
              {placed
                .filter((p) => p.group === g.id)
                .map((p) => (
                  <li
                    key={p.item.id}
                    className="pop-in rounded-lg px-2 py-1.5 text-xs font-semibold"
                    style={{
                      background: p.right ? 'var(--green-soft)' : 'var(--red-soft)',
                      color: p.right ? 'var(--green)' : 'var(--red)',
                      border: `1px solid ${p.right ? 'var(--green)' : 'var(--red)'}`,
                    }}
                  >
                    {p.right ? '✓' : '✗'} {p.item.emoji} {p.item.label}
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>

      {done && (
        <div
          className="mt-4 rounded-xl p-4 text-sm"
          style={{
            background: selectedOptionId === 'all' ? 'var(--green-soft)' : 'var(--red-soft)',
            color: selectedOptionId === 'all' ? 'var(--green)' : 'var(--red)',
            border: `1px solid ${selectedOptionId === 'all' ? 'var(--green)' : 'var(--red)'}`,
          }}
        >
          <p className="font-bold mb-1">
            {selectedOptionId === 'all'
              ? `✅ All ${question.items.length} sorted right!`
              : `❌ ${rightCount} of ${question.items.length} right. ${placed
                  .filter((p) => !p.right)
                  .map((p) => `${p.item.label} goes in “${question.groups.find((g) => g.id === p.item.group).label}”`)
                  .join('. ')}.`}
          </p>
          <p style={{ color: 'var(--ink)' }}>{question.explanation}</p>
        </div>
      )}
    </div>
  )
}
