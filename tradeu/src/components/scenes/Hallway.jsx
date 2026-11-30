import Hotspot from './Hotspot'
import { SwitchIcon } from './fixtures'

// The Okafors' hallway and stairs (Level 1, Lesson 6: switches).
// Violations: no light switch at the top of the stairs, and a switch
// with no cover plate.
export const hotspots = [
  {
    // REVIEW: stairway lighting switched at each floor level.
    id: 'hw-stairs-top',
    label: 'Top of the stairs, no light switch',
    isViolation: true,
    explanation: 'Stairs need a light switch at the top and the bottom, so nobody walks them in the dark.',
    cx: 92,
    cy: 120,
  },
  {
    id: 'hw-no-plate',
    label: 'Switch with no cover plate',
    isViolation: true,
    explanation: 'Without a cover plate, the live screws on the switch are right where fingers go.',
    cx: 300,
    cy: 330,
  },
  {
    id: 'hw-3way',
    label: 'Switch at the bottom of the stairs',
    isViolation: false,
    explanation: 'A 3-way switch, one of a pair. Good to go.',
    cx: 172,
    cy: 330,
  },
  {
    id: 'hw-light',
    label: 'Hallway ceiling light',
    isViolation: false,
    explanation: 'A covered ceiling light. Nothing wrong here.',
    cx: 300,
    cy: 64,
  },
]

export default function Hallway({ onTap, foundIds = [], showHint = false, nudgeId = null }) {
  return (
    <svg viewBox="0 0 400 520" className="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
      {/* upstairs landing + ceiling */}
      <rect x="0" y="0" width="400" height="40" fill="#EAE3D5" stroke="var(--border)" strokeWidth="1" />
      <rect x="0" y="40" width="400" height="360" fill="#E9EEF3" />
      <rect x="0" y="160" width="190" height="10" fill="#B48A5E" stroke="var(--ink-2)" strokeWidth="1.5" />
      {/* upstairs railing */}
      <line x1="10" y1="100" x2="180" y2="100" stroke="#B48A5E" strokeWidth="5" />
      {[30, 60, 90, 120, 150].map((x) => (
        <line key={x} x1={x} y1="100" x2={x} y2="160" stroke="#B48A5E" strokeWidth="3" />
      ))}

      {/* staircase down from the landing */}
      {Array.from({ length: 8 }).map((_, i) => (
        <rect key={i} x={20 + i * 14} y={170 + i * 28} width={160 - i * 14} height="28" fill="#C9A77C" stroke="var(--ink-2)" strokeWidth="1.5" />
      ))}
      <line x1="20" y1="170" x2="132" y2="394" stroke="#8A6845" strokeWidth="5" />

      {/* floor */}
      <rect x="0" y="400" width="400" height="120" fill="#D8BC94" />
      <rect x="0" y="396" width="400" height="6" fill="var(--ink-3)" opacity="0.4" />
      <rect x="200" y="430" width="180" height="50" rx="6" fill="#9FB7D6" opacity="0.7" />

      {/* hallway door */}
      <rect x="330" y="230" width="60" height="170" fill="#B48A5E" stroke="var(--ink-2)" strokeWidth="2" />
      <circle cx="340" cy="320" r="3.5" fill="var(--yellow)" />

      {/* ceiling light */}
      <ellipse cx="300" cy="56" rx="28" ry="10" fill="#FFF3B0" stroke="var(--ink-2)" strokeWidth="2" />

      {/* bottom-of-stairs 3-way switch */}
      <SwitchIcon x={162} y={316} />

      {/* switch with no plate: the box, the switch body and its screws */}
      <rect x="288" y="314" width="24" height="32" fill="#2B2F36" />
      <rect x="294" y="318" width="12" height="24" fill="#E8E2D2" stroke="var(--ink-2)" strokeWidth="1" />
      <rect x="297" y="324" width="6" height="10" fill="var(--ink-3)" />
      <circle cx="292" cy="322" r="2" fill="#D4A537" />
      <circle cx="308" cy="338" r="2" fill="#D4A537" />

      {hotspots.map((h) => (
        <Hotspot key={h.id} {...h} isFound={foundIds.includes(h.id)} showHint={showHint} nudge={h.id === nudgeId} onTap={onTap} />
      ))}
    </svg>
  )
}
