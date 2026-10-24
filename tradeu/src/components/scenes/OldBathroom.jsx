import Hotspot from './Hotspot'
import { OutletIcon, SwitchIcon, OpenJunctionBoxIcon } from './fixtures'

// A 1950s pink bathroom mid-refresh. The lesson: updating old work
// brings it up to today's rules, so the brand-new outlet is the
// violation, not the vintage tile.
export const hotspots = [
  {
    id: 'old-bath-new-outlet',
    label: 'New outlet by the sink, no GFCI',
    isViolation: true,
    explanation:
      'Old houses get a pass on old outlets, but not on new ones. Replace an outlet where code now calls for GFCI, and the new one has to be GFCI protected.',
    code: 'NEC 406.4(D)(3)',
    cx: 212,
    cy: 286,
  },
  {
    id: 'old-bath-open-box',
    label: 'Ceiling box with no fixture or cover',
    isViolation: true,
    explanation:
      "The old light came down and nothing went back up. Every box needs a fixture, cover or plate on it, so nobody can touch those splices.",
    code: 'NEC 314.25',
    cx: 200,
    cy: 20,
  },
  {
    id: 'old-bath-switch',
    label: 'Light switch',
    isViolation: false,
    explanation: "Switches don't need GFCI protection. This one's fine.",
    cx: 40,
    cy: 190,
  },
  {
    id: 'old-bath-vanity-light',
    label: 'Vanity light over the mirror',
    isViolation: false,
    explanation: "Mounted on its box with the canopy closed up. That's how it should look.",
    cx: 140,
    cy: 66,
  },
]

export default function OldBathroom({ onTap, foundIds = [], showHint = false, nudgeId = null }) {
  return (
    <svg viewBox="0 0 400 520" className="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
      {/* ceiling */}
      <rect x="0" y="0" width="400" height="34" fill="#EAE3D5" stroke="var(--border)" strokeWidth="1" />

      {/* upper wall */}
      <rect x="0" y="34" width="400" height="186" fill="#F3E9DC" />

      {/* 1950s pink tile wainscot with a black trim row */}
      <rect x="0" y="220" width="400" height="160" fill="#F2C4CC" />
      <g stroke="#E3A8B3" strokeWidth="1">
        {Array.from({ length: 21 }).map((_, i) => (
          <line key={`ptile-v-${i}`} x1={i * 20} y1="226" x2={i * 20} y2="380" />
        ))}
        {Array.from({ length: 8 }).map((_, i) => (
          <line key={`ptile-h-${i}`} x1="0" y1={246 + i * 20} x2="400" y2={246 + i * 20} />
        ))}
      </g>
      <rect x="0" y="220" width="400" height="6" fill="#2F2A2E" />

      {/* black-and-white checker floor */}
      <rect x="0" y="380" width="400" height="140" fill="#F4F1EA" />
      <g fill="#2F2A2E">
        {Array.from({ length: 7 }).map((_, row) =>
          Array.from({ length: 10 }).map((_, col) =>
            (row + col) % 2 === 0 ? <rect key={`chk-${row}-${col}`} x={col * 40} y={380 + row * 20} width="40" height="20" /> : null,
          ),
        )}
      </g>

      {/* door, far left */}
      <rect x="4" y="110" width="66" height="270" fill="#E2D8C4" stroke="var(--ink-2)" strokeWidth="2" />
      <circle cx="60" cy="248" r="3.5" fill="var(--ink-2)" />

      {/* vanity light bar */}
      <rect x="104" y="58" width="72" height="16" rx="3" fill="#D9D4C7" stroke="var(--ink-2)" strokeWidth="1.5" />
      {[118, 140, 162].map((x) => (
        <circle key={`bulb-${x}`} cx={x} cy="66" r="5" fill="var(--yellow)" stroke="var(--ink)" strokeWidth="1" />
      ))}

      {/* mirror */}
      <rect x="96" y="84" width="88" height="96" rx="6" fill="#CFE6EE" stroke="var(--ink-2)" strokeWidth="3" />
      <rect x="104" y="92" width="24" height="80" fill="#ffffff" opacity="0.25" />

      {/* pedestal sink */}
      <rect x="92" y="226" width="96" height="24" rx="10" fill="#FFFFFF" stroke="var(--ink-2)" strokeWidth="2" />
      <path d="M 124 250 L 130 372 L 150 372 L 156 250 Z" fill="#FFFFFF" stroke="var(--ink-2)" strokeWidth="2" />
      <path d="M 140 226 L 140 214 Q 140 206 148 206 L 154 206" fill="none" stroke="var(--ink-2)" strokeWidth="4" strokeLinecap="round" />

      {/* pink tub, right */}
      <rect x="250" y="290" width="146" height="86" rx="8" fill="#EBAAB6" stroke="var(--ink-2)" strokeWidth="2" />
      <rect x="250" y="290" width="146" height="10" rx="4" fill="#F2C4CC" stroke="var(--ink-2)" strokeWidth="1.5" />
      <path d="M 372 290 L 372 262 Q 372 254 380 254" fill="none" stroke="var(--ink-2)" strokeWidth="4" strokeLinecap="round" />

      {/* the old ceiling light, set aside on the floor */}
      <path d="M 196 400 L 236 400 L 228 414 L 204 414 Z" fill="#F3E3B5" stroke="var(--ink-2)" strokeWidth="1.5" />

      {/* ===== hotspot fixtures (visuals) ===== */}
      {/* new outlet: bright white plate against the old tile */}
      <OutletIcon x={202} y={272} />
      <OpenJunctionBoxIcon cx={200} cy={20} />
      <SwitchIcon x={30} y={176} />

      {/* ===== interactive hotspots ===== */}
      {hotspots.map((h) => (
        <Hotspot key={h.id} {...h} isFound={foundIds.includes(h.id)} showHint={showHint} nudge={h.id === nudgeId} onTap={onTap} />
      ))}
    </svg>
  )
}
