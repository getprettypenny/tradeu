import { TOOLS } from '../lib/toolbox'

// Home-screen toolbox: every tool in the set, collected ones in color
// and the rest as locked slots, so there's always a next one to chase.
export default function Toolbox({ tools }) {
  const owned = new Set(tools.map((t) => t.id))
  const next = TOOLS.find((t) => !owned.has(t.id))

  return (
    <div className="mx-5 mb-4 rounded-2xl p-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-bold">🧰 Your toolbox</span>
        <span className="text-xs font-semibold" style={{ color: 'var(--ink-2)' }}>
          {tools.length}/{TOOLS.length}
        </span>
      </div>
      <div className="grid grid-cols-6 gap-2">
        {TOOLS.map((t) => {
          const has = owned.has(t.id)
          return (
            <div
              key={t.id}
              title={has ? t.name : 'Locked'}
              aria-label={has ? t.name : 'Locked tool'}
              className="aspect-square rounded-xl flex items-center justify-center text-xl"
              style={{
                background: has ? 'var(--surface-2)' : 'transparent',
                border: has ? '1px solid var(--yellow)' : '1px dashed var(--border)',
                color: 'var(--ink-3)',
              }}
            >
              {has ? t.emoji : '?'}
            </div>
          )
        })}
      </div>
      <p className="text-xs mt-3" style={{ color: 'var(--ink-2)' }}>
        {next
          ? 'Clear new rooms, play the daily room, and keep your streak to earn the next tool.'
          : 'Full toolbox. You earned every tool!'}
      </p>
    </div>
  )
}
