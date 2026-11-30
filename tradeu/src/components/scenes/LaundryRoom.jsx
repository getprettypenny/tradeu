import Hotspot from './Hotspot'
import { GfciOutletIcon, SwitchIcon } from './fixtures'

// The Nguyens' laundry room (Level 1, Lesson 3: circuits and breakers).
// Violations: an open slot in the breaker panel, and a dryer running on
// an extension cord.
export const hotspots = [
  {
    // REVIEW: unused panel openings must be closed (filler plates).
    id: 'ld-panel-gap',
    label: 'Breaker panel with an empty slot',
    isViolation: true,
    explanation: 'An empty slot leaves live parts where fingers can reach them. It needs a filler plate.',
    cx: 100,
    cy: 193,
  },
  {
    id: 'ld-dryer-cord',
    label: 'Dryer on an extension cord',
    isViolation: true,
    explanation: 'A dryer pulls around 24 amps, way more than an extension cord can handle. It needs its own outlet.',
    cx: 318,
    cy: 420,
  },
  {
    // REVIEW: GFCI for laundry-area receptacles.
    id: 'ld-gfci',
    label: 'GFCI outlet by the washer',
    isViolation: false,
    explanation: 'Laundry outlets get GFCI because of all the water. This one’s good.',
    cx: 190,
    cy: 254,
  },
  {
    id: 'ld-switch',
    label: 'Light switch',
    isViolation: false,
    explanation: 'Just a light switch. Nothing wrong here.',
    cx: 370,
    cy: 190,
  },
]

export default function LaundryRoom({ onTap, foundIds = [], showHint = false, nudgeId = null }) {
  return (
    <svg viewBox="0 0 400 520" className="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="400" height="34" fill="#EAE3D5" stroke="var(--border)" strokeWidth="1" />
      <rect x="0" y="34" width="400" height="346" fill="#E3EEE8" />
      <rect x="170" y="10" width="60" height="12" rx="6" fill="var(--yellow)" stroke="var(--ink)" strokeWidth="1.5" />

      {/* floor: vinyl tiles */}
      <rect x="0" y="380" width="400" height="140" fill="#CFCBC2" />
      <g stroke="var(--border)" strokeWidth="1">
        {Array.from({ length: 10 }).map((_, i) => (
          <line key={i} x1={i * 40} y1="380" x2={i * 40} y2="520" />
        ))}
        <line x1="0" y1="450" x2="400" y2="450" />
      </g>
      <rect x="0" y="376" width="400" height="6" fill="var(--ink-3)" opacity="0.4" />

      {/* breaker panel on the left wall, one slot missing its filler */}
      <rect x="40" y="70" width="84" height="150" rx="4" fill="#D9DDE2" stroke="var(--ink-2)" strokeWidth="2" />
      <rect x="64" y="80" width="36" height="16" rx="2" fill="#fff" stroke="var(--ink-2)" strokeWidth="1.5" />
      {[0, 1, 2, 3].map((row) =>
        [0, 1].map((col) => {
          const x = 50 + col * 36
          const y = 106 + row * 26
          const missing = row === 3 && col === 1
          return missing ? (
            <g key={`${row}-${col}`}>
              <rect x={x} y={y} width="28" height="18" fill="#2B2F36" stroke="var(--ink-2)" strokeWidth="1.5" />
              <rect x={x + 6} y={y + 6} width="16" height="4" fill="#C08A2E" />
            </g>
          ) : (
            <g key={`${row}-${col}`}>
              <rect x={x} y={y} width="28" height="18" rx="2" fill="#fff" stroke="var(--ink-2)" strokeWidth="1.5" />
              <rect x={x + 10} y={y + 4} width="8" height="10" rx="1.5" fill="var(--ink-3)" />
            </g>
          )
        }),
      )}

      {/* washer */}
      <rect x="150" y="280" width="90" height="100" rx="4" fill="#fff" stroke="var(--ink-2)" strokeWidth="2" />
      <rect x="150" y="280" width="90" height="18" fill="#EEF1F4" stroke="var(--ink-2)" strokeWidth="1.5" />
      <circle cx="195" cy="336" r="26" fill="#CFE3F2" stroke="var(--ink-2)" strokeWidth="2.5" />
      <GfciOutletIcon x={180} y={240} />

      {/* dryer, its plug on an orange extension cord to the wall */}
      <rect x="250" y="280" width="90" height="100" rx="4" fill="#fff" stroke="var(--ink-2)" strokeWidth="2" />
      <rect x="250" y="280" width="90" height="18" fill="#EEF1F4" stroke="var(--ink-2)" strokeWidth="1.5" />
      <circle cx="295" cy="336" r="26" fill="#EDEAE4" stroke="var(--ink-2)" strokeWidth="2.5" />
      <path d="M 340 360 Q 360 400 330 420 Q 300 440 340 450 Q 380 460 384 300" fill="none" stroke="#F2A541" strokeWidth="4" />
      <rect x="308" y="412" width="20" height="16" rx="3" fill="#F2A541" stroke="var(--ink-2)" strokeWidth="1.5" />

      <SwitchIcon x={360} y={176} />

      {hotspots.map((h) => (
        <Hotspot key={h.id} {...h} isFound={foundIds.includes(h.id)} showHint={showHint} nudge={h.id === nudgeId} onTap={onTap} />
      ))}
    </svg>
  )
}
