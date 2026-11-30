import Hotspot from './Hotspot'
import { OutletIcon, SwitchIcon } from './fixtures'

// Priya's daughter's bedroom (Level 1, Lesson 5: outlets up close).
// Violations: a cracked cover plate, and an outlet pulled out of the wall.
export const hotspots = [
  {
    id: 'kr-cracked-plate',
    label: 'Outlet with a cracked cover',
    isViolation: true,
    explanation: 'A cracked cover leaves live parts exposed. In a kid’s room especially, it gets replaced right away.',
    cx: 70,
    cy: 344,
  },
  {
    id: 'kr-loose-outlet',
    label: 'Outlet pulled out of the wall',
    isViolation: true,
    explanation: 'An outlet hanging out of the wall can work its wires loose. It gets screwed back into its box.',
    cx: 330,
    cy: 344,
  },
  {
    id: 'kr-nightlight',
    label: 'Night light in an outlet',
    isViolation: false,
    explanation: 'A night light uses almost no power. All good.',
    cx: 200,
    cy: 344,
  },
  {
    id: 'kr-switch',
    label: 'Light switch',
    isViolation: false,
    explanation: 'Just a light switch. Nothing wrong here.',
    cx: 372,
    cy: 190,
  },
]

export default function KidsRoom({ onTap, foundIds = [], showHint = false, nudgeId = null }) {
  return (
    <svg viewBox="0 0 400 520" className="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="400" height="34" fill="#EAE3D5" stroke="var(--border)" strokeWidth="1" />
      <rect x="0" y="34" width="400" height="346" fill="#F4E6D8" />
      <rect x="170" y="10" width="60" height="12" rx="6" fill="var(--yellow)" stroke="var(--ink)" strokeWidth="1.5" />

      {/* night window with stars */}
      <rect x="140" y="70" width="120" height="100" rx="3" fill="#2E3B63" stroke="var(--ink-2)" strokeWidth="2.5" />
      <line x1="200" y1="70" x2="200" y2="170" stroke="var(--ink-2)" strokeWidth="2" />
      {[
        [160, 92],
        [184, 130],
        [222, 88],
        [244, 140],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="2.5" fill="#FFF3B0" />
      ))}
      <circle cx="236" cy="108" r="9" fill="#FFF3B0" />

      {/* floor + rug */}
      <rect x="0" y="380" width="400" height="140" fill="#D8BC94" />
      <rect x="0" y="376" width="400" height="6" fill="var(--ink-3)" opacity="0.4" />
      <ellipse cx="200" cy="462" rx="110" ry="30" fill="#9FD3C7" opacity="0.8" />

      {/* bed */}
      <rect x="20" y="250" width="16" height="130" fill="#B48A5E" stroke="var(--ink-2)" strokeWidth="2" />
      <rect x="36" y="300" width="110" height="50" rx="6" fill="#F7B7C5" stroke="var(--ink-2)" strokeWidth="2" />
      <rect x="40" y="290" width="36" height="16" rx="6" fill="#fff" stroke="var(--ink-2)" strokeWidth="1.5" />

      {/* toy box */}
      <rect x="250" y="320" width="60" height="56" rx="4" fill="#7FB3E0" stroke="var(--ink-2)" strokeWidth="2" />
      <circle cx="268" cy="314" r="8" fill="#F2A541" stroke="var(--ink-2)" strokeWidth="1.5" />

      {/* cracked outlet (left), night light (middle), loose outlet (right) */}
      <OutletIcon x={60} y={330} />
      <path d="M 62 334 L 70 344 L 66 352 L 76 358" fill="none" stroke="var(--ink)" strokeWidth="1.5" />
      <OutletIcon x={190} y={330} />
      <path d="M 196 344 q 4 -10 8 0 z" fill="#FFF3B0" stroke="var(--ink-2)" strokeWidth="1" />
      <rect x="318" y="330" width="22" height="30" rx="2" fill="#2B2F36" />
      <g transform="rotate(14 330 350)">
        <OutletIcon x={322} y={338} />
      </g>
      <path d="M 324 360 Q 318 372 326 378" stroke="var(--ink)" strokeWidth="1.5" fill="none" />
      <path d="M 336 360 Q 342 372 334 378" stroke="#DCD5C4" strokeWidth="1.5" fill="none" />

      <SwitchIcon x={362} y={176} />

      {hotspots.map((h) => (
        <Hotspot key={h.id} {...h} isFound={foundIds.includes(h.id)} showHint={showHint} nudge={h.id === nudgeId} onTap={onTap} />
      ))}
    </svg>
  )
}
