import Hotspot from './Hotspot'
import { OutletIcon, SwitchIcon } from './fixtures'

// Mrs. Lopez's living room (Level 1, Lesson 2: volts, amps and watts).
// Two violations about power use: a space heater on a power strip, and
// an extension cord crushed in a door.
export const hotspots = [
  {
    id: 'lr-heater-strip',
    label: 'Space heater on a power strip',
    isViolation: true,
    explanation: 'A space heater pulls about 12.5 amps, nearly a whole circuit, so it plugs straight into the wall, never into a power strip.',
    cx: 118,
    cy: 418,
  },
  {
    id: 'lr-cord-door',
    label: 'Extension cord pinched in the door',
    isViolation: true,
    explanation: 'A door slamming on a cord crushes the wires inside until they overheat.',
    cx: 336,
    cy: 400,
  },
  {
    id: 'lr-lamp-outlet',
    label: 'Lamp plugged into the wall',
    isViolation: false,
    explanation: 'A lamp barely sips power. Good to go.',
    cx: 252,
    cy: 344,
  },
  {
    id: 'lr-switch',
    label: 'Light switch',
    isViolation: false,
    explanation: 'Just a light switch. Nothing wrong here.',
    cx: 290,
    cy: 190,
  },
]

export default function LivingRoom({ onTap, foundIds = [], showHint = false, nudgeId = null }) {
  return (
    <svg viewBox="0 0 400 520" className="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
      {/* ceiling + walls */}
      <rect x="0" y="0" width="400" height="34" fill="#EAE3D5" stroke="var(--border)" strokeWidth="1" />
      <rect x="0" y="34" width="400" height="346" fill="#EDE6F0" />
      <circle cx="200" cy="22" r="10" fill="var(--yellow)" stroke="var(--ink)" strokeWidth="1.5" />

      {/* window */}
      <rect x="40" y="80" width="120" height="110" rx="3" fill="#CFE3F2" stroke="var(--ink-2)" strokeWidth="2.5" />
      <line x1="100" y1="80" x2="100" y2="190" stroke="var(--ink-2)" strokeWidth="2" />
      <line x1="40" y1="135" x2="160" y2="135" stroke="var(--ink-2)" strokeWidth="2" />
      <rect x="30" y="74" width="20" height="124" fill="#D9C2DE" opacity="0.8" />
      <rect x="150" y="74" width="20" height="124" fill="#D9C2DE" opacity="0.8" />

      {/* floor: wood planks */}
      <rect x="0" y="380" width="400" height="140" fill="#D8BC94" />
      <g stroke="#C3A47A" strokeWidth="1">
        {[410, 440, 470, 500].map((y) => (
          <line key={y} x1="0" y1={y} x2="400" y2={y} />
        ))}
      </g>
      <rect x="0" y="376" width="400" height="6" fill="var(--ink-3)" opacity="0.4" />

      {/* rug */}
      <ellipse cx="200" cy="468" rx="130" ry="32" fill="#C9879A" opacity="0.75" />

      {/* couch */}
      <rect x="150" y="300" width="170" height="60" rx="10" fill="#7C9CB8" stroke="var(--ink-2)" strokeWidth="2" />
      <rect x="140" y="330" width="190" height="46" rx="8" fill="#8EAECA" stroke="var(--ink-2)" strokeWidth="2" />
      <rect x="150" y="376" width="10" height="10" fill="var(--ink-2)" />
      <rect x="310" y="376" width="10" height="10" fill="var(--ink-2)" />

      {/* floor lamp beside the couch, cord to the wall outlet */}
      <line x1="232" y1="236" x2="232" y2="296" stroke="var(--ink-2)" strokeWidth="3" />
      <path d="M 214 236 L 250 236 L 242 210 L 222 210 Z" fill="#F6E7B0" stroke="var(--ink-2)" strokeWidth="2" />
      <OutletIcon x={242} y={330} />

      {/* space heater on the floor, plugged into a power strip */}
      <rect x="40" y="400" width="44" height="60" rx="6" fill="#F2F2F2" stroke="var(--ink-2)" strokeWidth="2" />
      {[412, 422, 432, 442].map((y) => (
        <line key={y} x1="48" y1={y} x2="76" y2={y} stroke="var(--orange, #E67E22)" strokeWidth="2.5" />
      ))}
      <path d="M 84 440 Q 96 446 98 428" fill="none" stroke="var(--ink-2)" strokeWidth="2" />
      <rect x="96" y="412" width="44" height="12" rx="3" fill="#FFFFFF" stroke="var(--red)" strokeWidth="1.5" />
      {[104, 113, 122, 131].map((x) => (
        <circle key={x} cx={x} cy="418" r="1.5" fill="var(--red)" />
      ))}
      <path d="M 140 418 Q 150 400 130 372" fill="none" stroke="var(--ink-2)" strokeWidth="2" />
      <OutletIcon x={120} y={344} />

      {/* doorway on the right, extension cord running under the closed door */}
      <rect x="320" y="200" width="70" height="180" fill="#B48A5E" stroke="var(--ink-2)" strokeWidth="2" />
      <circle cx="330" cy="292" r="3.5" fill="var(--yellow)" stroke="var(--ink-2)" strokeWidth="1" />
      <path d="M 290 452 Q 320 420 336 396 Q 344 384 360 380" fill="none" stroke="#F2A541" strokeWidth="3.5" />
      <path d="M 330 404 L 342 396" stroke="var(--red)" strokeWidth="2" />

      <SwitchIcon x={280} y={176} />

      {hotspots.map((h) => (
        <Hotspot key={h.id} {...h} isFound={foundIds.includes(h.id)} showHint={showHint} nudge={h.id === nudgeId} onTap={onTap} />
      ))}
    </svg>
  )
}
