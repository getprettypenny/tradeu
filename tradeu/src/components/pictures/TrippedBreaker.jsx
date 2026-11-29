import { Target } from '../TapQuestion'

// A panel of six breakers. ON handles sit toward the center line, OFF
// toward the edge; a tripped one stops in the middle. Target ids b1..b6;
// b4 (Kitchen) is the tripped one.
const BREAKERS = [
  { id: 'b1', label: 'Bedroom', side: 'left', row: 0, pos: 'on' },
  { id: 'b2', label: 'Bath', side: 'right', row: 0, pos: 'on' },
  { id: 'b3', label: 'Living rm', side: 'left', row: 1, pos: 'on' },
  { id: 'b4', label: 'Kitchen', side: 'right', row: 1, pos: 'tripped' },
  { id: 'b5', label: 'Garage', side: 'left', row: 2, pos: 'on' },
  { id: 'b6', label: 'Laundry', side: 'right', row: 2, pos: 'on' },
]

export default function TrippedBreaker(props) {
  return (
    <svg viewBox="0 0 400 300" className="w-full h-auto select-none" role="group" aria-label="A breaker panel">
      <rect x="70" y="6" width="260" height="288" rx="12" fill="#FBF8F2" stroke="var(--ink-2)" strokeWidth="2.5" />
      <line x1="200" y1="56" x2="200" y2="282" stroke="var(--ink-3)" strokeWidth="2" strokeDasharray="4 5" />
      {/* main breaker */}
      <rect x="160" y="18" width="80" height="28" rx="4" fill="#fff" stroke="var(--ink-2)" strokeWidth="2" />
      <rect x="192" y="23" width="16" height="18" rx="3" fill="var(--ink-2)" />
      {BREAKERS.map((b) => {
        const left = b.side === 'left'
        const x = left ? 96 : 212
        const y = 66 + b.row * 76
        // handle: ON toward the center line, OFF toward the edge, tripped in between
        const offset = { on: left ? 44 : 8, tripped: 26, off: left ? 8 : 44 }[b.pos]
        const cx = x + 46
        const cy = y + 20
        return (
          <Target key={b.id} {...props} id={b.id} label={`${b.label} breaker`} cx={cx} cy={cy} r={34}>
            <rect x={x} y={y} width="92" height="40" rx="5" fill="#fff" stroke="var(--ink-2)" strokeWidth="2" />
            <rect x={x + 8} y={y + 12} width="76" height="16" rx="3" fill="#EFEAE0" />
            <rect x={x + offset} y={y + 8} width="24" height="24" rx="4" fill="#2B2F36" />
            <text x={cx} y={y + 58} textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--ink-2)">
              {b.label}
            </text>
          </Target>
        )
      })}
    </svg>
  )
}
