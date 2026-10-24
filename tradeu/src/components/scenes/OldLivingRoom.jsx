import Hotspot from './Hotspot'
import { OutletIcon, GfciOutletIcon, SwitchIcon, TwoProngOutletIcon } from './fixtures'

// Room 1 of the Old House lesson, and of the Old House ad intro, so it's
// a tutorial like the modern Bathroom: one violation, pointed at from
// the start. The lesson is that in a house with no ground wires, the
// modern-looking outlet is the wrong one and the old one is fine.
export const hotspots = [
  {
    id: 'old-living-three-prong',
    label: 'Three-prong outlet on two-wire circuit',
    isViolation: true,
    explanation:
      "This house has no ground wire, so that third hole isn't connected to anything. A three-prong outlet here needs GFCI protection and a \"No equipment ground\" label.",
    code: 'NEC 406.4(D)(2)',
    cx: 256,
    cy: 336,
  },
  {
    id: 'old-living-two-prong',
    label: 'Original two-prong outlet',
    isViolation: false,
    explanation: "Old, but allowed. A two-prong outlet can stay on a circuit that has no ground. It's honest about what it is.",
    cx: 64,
    cy: 336,
  },
  {
    id: 'old-living-labeled-gfci',
    label: 'GFCI outlet labeled "No equipment ground"',
    isViolation: false,
    explanation:
      'This is an approved fix for a house without ground wires: a GFCI outlet, labeled so nobody assumes there is a ground.',
    cx: 344,
    cy: 336,
  },
  {
    id: 'old-living-switch',
    label: 'Light switch',
    isViolation: false,
    explanation: "Switches don't need a ground to be safe here. This one's fine.",
    cx: 120,
    cy: 190,
  },
]

export default function OldLivingRoom({ onTap, foundIds = [], showHint = false, nudgeId = null }) {
  return (
    <svg viewBox="0 0 400 520" className="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
      {/* ceiling with crown molding */}
      <rect x="0" y="0" width="400" height="34" fill="#EAE3D5" stroke="var(--border)" strokeWidth="1" />
      <rect x="0" y="30" width="400" height="6" fill="#D8CDB6" />

      {/* old ceiling fixture */}
      <g>
        <rect x="186" y="0" width="28" height="6" fill="var(--ink-3)" />
        <path d="M 180 6 L 220 6 L 210 22 L 190 22 Z" fill="var(--yellow)" stroke="var(--ink)" strokeWidth="1.5" />
      </g>

      {/* striped wallpaper */}
      <rect x="0" y="36" width="400" height="344" fill="#EDE2C9" />
      <g fill="#E2D3B2">
        {Array.from({ length: 20 }).map((_, i) => (
          <rect key={`stripe-${i}`} x={i * 20 + 6} y="36" width="8" height="344" />
        ))}
      </g>
      {/* chair rail */}
      <rect x="0" y="252" width="400" height="6" fill="#B8956A" />

      {/* wood floor */}
      <rect x="0" y="380" width="400" height="140" fill="#B98E5E" />
      <g stroke="#9C7448" strokeWidth="1.5">
        {Array.from({ length: 6 }).map((_, i) => (
          <line key={`board-${i}`} x1="0" y1={392 + i * 22} x2="400" y2={392 + i * 22} />
        ))}
      </g>
      <rect x="0" y="374" width="400" height="8" fill="#8E6A42" />

      {/* doorway, far left */}
      <rect x="4" y="96" width="74" height="278" fill="#D8C7A4" stroke="var(--ink-2)" strokeWidth="2" />
      <circle cx="68" cy="246" r="3.5" fill="#B8956A" stroke="var(--ink-2)" strokeWidth="1" />

      {/* window with curtains */}
      <rect x="210" y="70" width="110" height="120" fill="#CFE6EE" stroke="var(--ink-2)" strokeWidth="3" />
      <line x1="265" y1="70" x2="265" y2="190" stroke="var(--ink-2)" strokeWidth="2" />
      <line x1="210" y1="130" x2="320" y2="130" stroke="var(--ink-2)" strokeWidth="2" />
      <rect x="196" y="62" width="138" height="6" fill="#8E6A42" />
      <path d="M 198 68 L 222 68 L 214 200 L 198 200 Z" fill="#C46A5A" />
      <path d="M 332 68 L 308 68 L 316 200 L 332 200 Z" fill="#C46A5A" />

      {/* armchair */}
      <g stroke="var(--ink-2)" strokeWidth="2">
        <rect x="140" y="270" width="80" height="66" rx="10" fill="#6F8F7A" />
        <rect x="132" y="300" width="96" height="52" rx="8" fill="#7FA08A" />
        <rect x="128" y="296" width="16" height="50" rx="6" fill="#6F8F7A" />
        <rect x="216" y="296" width="16" height="50" rx="6" fill="#6F8F7A" />
      </g>
      <g stroke="var(--ink-2)" strokeWidth="2">
        <line x1="142" y1="352" x2="142" y2="372" />
        <line x1="218" y1="352" x2="218" y2="372" />
      </g>

      {/* side table with lamp plugged into the two-prong outlet */}
      <rect x="86" y="300" width="36" height="6" fill="#8E6A42" stroke="var(--ink-2)" strokeWidth="1.5" />
      <line x1="92" y1="306" x2="92" y2="372" stroke="var(--ink-2)" strokeWidth="2" />
      <line x1="116" y1="306" x2="116" y2="372" stroke="var(--ink-2)" strokeWidth="2" />
      <rect x="99" y="282" width="10" height="18" fill="#C9B79A" stroke="var(--ink-2)" strokeWidth="1.5" />
      <path d="M 90 282 L 118 282 L 112 262 L 96 262 Z" fill="#F3E3B5" stroke="var(--ink-2)" strokeWidth="1.5" />
      <path d="M 99 300 Q 84 330 72 334" fill="none" stroke="var(--ink-3)" strokeWidth="1.5" />

      {/* radio console, right */}
      <rect x="292" y="282" width="96" height="40" rx="4" fill="#9C7448" stroke="var(--ink-2)" strokeWidth="2" />
      <rect x="300" y="290" width="44" height="24" rx="3" fill="#D8C7A4" stroke="var(--ink-2)" strokeWidth="1" />
      <circle cx="360" cy="302" r="6" fill="#D8C7A4" stroke="var(--ink-2)" strokeWidth="1" />
      <circle cx="376" cy="302" r="4" fill="#D8C7A4" stroke="var(--ink-2)" strokeWidth="1" />
      <line x1="302" y1="322" x2="302" y2="372" stroke="var(--ink-2)" strokeWidth="2" />
      <line x1="378" y1="322" x2="378" y2="372" stroke="var(--ink-2)" strokeWidth="2" />

      {/* ===== hotspot fixtures (visuals) ===== */}
      <OutletIcon x={246} y={322} />
      <TwoProngOutletIcon x={54} y={322} />
      <GfciOutletIcon x={334} y={322} />
      {/* "No equipment ground" sticker under the GFCI */}
      <rect x="326" y="352" width="36" height="9" fill="#FFFFFF" stroke="var(--ink-3)" strokeWidth="0.75" />
      <text x="344" y="358.5" textAnchor="middle" fontSize="4.6" fontWeight="700" fill="#3A4046">
        NO EQUIP. GROUND
      </text>
      <SwitchIcon x={110} y={176} />

      {/* ===== interactive hotspots ===== */}
      {hotspots.map((h) => (
        <Hotspot key={h.id} {...h} isFound={foundIds.includes(h.id)} showHint={showHint} nudge={h.id === nudgeId} onTap={onTap} />
      ))}
    </svg>
  )
}
