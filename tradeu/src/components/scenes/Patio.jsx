import Hotspot from './Hotspot'
import { OutletIcon, GfciOutletIcon } from './fixtures'

// The Garcias' backyard patio (Level 1, Lesson 7: GFCI).
// Violations: an outdoor outlet with no GFCI, and an outlet whose cover
// is broken off in the rain.
export const hotspots = [
  {
    id: 'pt-no-gfci',
    label: 'Outdoor outlet with no GFCI',
    isViolation: true,
    explanation: 'Outdoor outlets need GFCI: rain, wet grass and bare feet make the perfect shock path.',
    cx: 92,
    cy: 300,
  },
  {
    id: 'pt-broken-cover',
    label: 'Outlet with its cover broken off',
    isViolation: true,
    explanation: 'Outdoors, an outlet needs a weatherproof cover, or rain gets right inside it.',
    cx: 330,
    cy: 300,
  },
  {
    id: 'pt-bubble-cover',
    label: 'GFCI outlet under a bubble cover',
    isViolation: false,
    explanation: 'GFCI plus an in-use bubble cover that keeps rain out even with something plugged in. Perfect.',
    cx: 214,
    cy: 300,
  },
  {
    id: 'pt-porch-light',
    label: 'Porch light',
    isViolation: false,
    explanation: 'A light made for outdoors. Nothing wrong here.',
    cx: 214,
    cy: 150,
  },
]

export default function Patio({ onTap, foundIds = [], showHint = false, nudgeId = null }) {
  return (
    <svg viewBox="0 0 400 520" className="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
      {/* rainy sky */}
      <rect x="0" y="0" width="400" height="120" fill="#B8C7D6" />
      {Array.from({ length: 18 }).map((_, i) => (
        <line key={i} x1={(i * 23) % 400} y1={(i * 37) % 110} x2={((i * 23) % 400) - 4} y2={((i * 37) % 110) + 10} stroke="#7E95AD" strokeWidth="1.5" />
      ))}

      {/* house wall: siding */}
      <rect x="0" y="100" width="400" height="280" fill="#E7DCC6" />
      <g stroke="#D3C6AC" strokeWidth="1.5">
        {Array.from({ length: 14 }).map((_, i) => (
          <line key={i} x1="0" y1={110 + i * 20} x2="400" y2={110 + i * 20} />
        ))}
      </g>
      <rect x="0" y="94" width="400" height="10" fill="#8A6845" />

      {/* back door */}
      <rect x="250" y="190" width="60" height="190" fill="#7C9CB8" stroke="var(--ink-2)" strokeWidth="2" />
      <rect x="260" y="204" width="40" height="50" fill="#CFE3F2" stroke="var(--ink-2)" strokeWidth="1.5" />

      {/* porch light */}
      <rect x="206" y="136" width="16" height="28" rx="3" fill="#FFF3B0" stroke="var(--ink-2)" strokeWidth="2" />

      {/* plain outlet (no GFCI) on the left */}
      <OutletIcon x={82} y={286} />

      {/* GFCI under a bubble cover */}
      <GfciOutletIcon x={204} y={286} />
      <path d="M 198 284 Q 198 272 214 272 Q 230 272 230 284 L 230 318 L 198 318 Z" fill="#CFE3F2" fillOpacity="0.45" stroke="var(--ink-2)" strokeWidth="1.5" />

      {/* outlet with broken cover hanging */}
      <OutletIcon x={320} y={286} />
      <path d="M 340 316 L 352 344 L 344 348 L 334 320" fill="#B9BEC6" stroke="var(--ink-2)" strokeWidth="1.5" />

      {/* patio slab, puddles, chairs */}
      <rect x="0" y="380" width="400" height="140" fill="#BDB8AF" />
      <ellipse cx="120" cy="440" rx="50" ry="10" fill="#9DB4C9" opacity="0.8" />
      <ellipse cx="320" cy="480" rx="40" ry="8" fill="#9DB4C9" opacity="0.8" />
      <rect x="40" y="400" width="44" height="40" rx="4" fill="#F2A541" stroke="var(--ink-2)" strokeWidth="1.5" />
      <rect x="160" y="420" width="70" height="8" fill="#8A6845" />
      <line x1="170" y1="428" x2="170" y2="460" stroke="#8A6845" strokeWidth="4" />
      <line x1="220" y1="428" x2="220" y2="460" stroke="#8A6845" strokeWidth="4" />

      {hotspots.map((h) => (
        <Hotspot key={h.id} {...h} isFound={foundIds.includes(h.id)} showHint={showHint} nudge={h.id === nudgeId} onTap={onTap} />
      ))}
    </svg>
  )
}
