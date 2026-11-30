import Hotspot from './Hotspot'
import { OpenJunctionBoxIcon } from './fixtures'

// Mr. Bell's unfinished basement ceiling (Level 1, Lesson 4: know your
// wires). Violations: a junction box with no cover, and wires taped
// together outside a box.
export const hotspots = [
  {
    id: 'bs-open-box',
    label: 'Junction box with no cover',
    isViolation: true,
    explanation: 'Every junction box needs a cover, so nobody can touch the live connections inside.',
    cx: 120,
    cy: 120,
  },
  {
    id: 'bs-taped-splice',
    label: 'Wires taped together outside a box',
    isViolation: true,
    explanation: 'Wires can only be joined inside a box. Tape alone can come loose and spark in the ceiling.',
    cx: 268,
    cy: 132,
  },
  {
    id: 'bs-covered-box',
    label: 'Covered junction box',
    isViolation: false,
    explanation: 'Connections inside, cover on. That’s how it’s done.',
    cx: 340,
    cy: 96,
  },
  {
    id: 'bs-stapled-cable',
    label: 'Cable stapled along a beam',
    isViolation: false,
    explanation: 'Cable neatly stapled along the beam, where nothing can snag it. Nice work.',
    cx: 196,
    cy: 74,
  },
]

export default function Basement({ onTap, foundIds = [], showHint = false, nudgeId = null }) {
  return (
    <svg viewBox="0 0 400 520" className="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
      {/* subfloor above and joists */}
      <rect x="0" y="0" width="400" height="60" fill="#C9A77C" />
      {[20, 100, 180, 260, 340].map((x) => (
        <rect key={x} x={x} y="0" width="18" height="170" fill="#D9B88B" stroke="#A8865C" strokeWidth="1.5" />
      ))}
      {/* concrete walls */}
      <rect x="0" y="170" width="400" height="230" fill="#D6D3CE" />
      <g stroke="#C4C0B9" strokeWidth="1">
        {[220, 270, 320, 370].map((y) => (
          <line key={y} x1="0" y1={y} x2="400" y2={y} />
        ))}
      </g>
      <rect x="0" y="60" width="400" height="110" fill="#E7DCCB" opacity="0.5" />

      {/* floor */}
      <rect x="0" y="400" width="400" height="120" fill="#BDB8AF" />

      {/* stairs */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={250 + i * 24} y={260 + i * 24} width={150 - i * 24} height="14" fill="#B48A5E" stroke="var(--ink-2)" strokeWidth="1.5" />
      ))}

      {/* bare bulb on a covered box */}
      <circle cx="340" cy="96" r="12" fill="#B9BEC6" stroke="var(--ink-2)" strokeWidth="2" />
      <circle cx="340" cy="118" r="9" fill="#FFF3B0" stroke="var(--ink-2)" strokeWidth="1.5" />

      {/* yellow cable stapled along a joist */}
      <path d="M 196 0 L 196 150" stroke="#E8C547" strokeWidth="4" />
      {[30, 74, 118].map((y) => (
        <rect key={y} x="190" y={y} width="12" height="4" fill="var(--ink-2)" />
      ))}

      {/* cable into an open junction box */}
      <path d="M 40 120 L 110 120" stroke="#E8C547" strokeWidth="4" />
      <OpenJunctionBoxIcon cx={120} cy={120} />

      {/* taped splice dangling between joists */}
      <path d="M 210 110 Q 240 150 262 132" stroke="#E8C547" strokeWidth="4" fill="none" />
      <path d="M 274 132 Q 300 120 330 96" stroke="#E8C547" strokeWidth="4" fill="none" />
      <rect x="258" y="126" width="20" height="12" rx="3" fill="#2B2F36" />

      {hotspots.map((h) => (
        <Hotspot key={h.id} {...h} isFound={foundIds.includes(h.id)} showHint={showHint} nudge={h.id === nudgeId} onTap={onTap} />
      ))}
    </svg>
  )
}
