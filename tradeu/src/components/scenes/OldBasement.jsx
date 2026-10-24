import Hotspot from './Hotspot'

// Unfinished basement in an old house: open joists, a fuse box, and
// knob-and-tube wiring. Two violations; the knob-and-tube is there to
// teach that old isn't automatically wrong.
export const hotspots = [
  {
    id: 'old-basement-oversized-fuse',
    label: '30-amp fuse on a 14-gauge circuit',
    isViolation: true,
    explanation:
      "14-gauge wire is only good for 15 amps. A 30-amp fuse lets the wire overheat long before the fuse blows. Someone 'fixed' a fuse that kept blowing.",
    code: 'NEC 240.4(D)',
    cx: 40,
    cy: 196,
  },
  {
    id: 'old-basement-stapled-cord',
    label: 'Extension cord stapled to a joist',
    isViolation: true,
    explanation:
      "Extension cords can't stand in for permanent wiring or be fastened to the building. This light needs a real circuit.",
    code: 'NEC 400.12',
    cx: 268,
    cy: 100,
  },
  {
    id: 'old-basement-knob-and-tube',
    label: 'Knob-and-tube wiring on the joists',
    isViolation: false,
    explanation:
      "Old, but not automatically a violation. Intact and out in the open like this, it can stay. Many electricians still recommend replacing it, and it can't be buried in insulation.",
    cx: 152,
    cy: 74,
  },
  {
    id: 'old-basement-covered-box',
    label: 'Junction box with a cover',
    isViolation: false,
    explanation: 'Splices belong inside a box with a cover on it. This one is closed up.',
    cx: 350,
    cy: 200,
  },
]

export default function OldBasement({ onTap, foundIds = [], showHint = false, nudgeId = null }) {
  return (
    <svg viewBox="0 0 400 520" className="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
      {/* subfloor above the joists */}
      <rect x="0" y="0" width="400" height="40" fill="#C9AE84" stroke="var(--border)" strokeWidth="1" />

      {/* shadowed cavities between the joists */}
      <rect x="0" y="40" width="400" height="80" fill="#7A6247" />

      {/* open joists */}
      {Array.from({ length: 5 }).map((_, i) => (
        <rect key={`joist-${i}`} x={10 + i * 88} y="40" width="22" height="80" fill="#B8935F" stroke="#8E6A42" strokeWidth="1.5" />
      ))}

      {/* knob-and-tube: two separate wires on porcelain knobs across the joists */}
      <g>
        <line x1="0" y1="66" x2="400" y2="66" stroke="#3A2E22" strokeWidth="2" />
        <line x1="0" y1="82" x2="400" y2="82" stroke="#3A2E22" strokeWidth="2" />
        {Array.from({ length: 5 }).map((_, i) => (
          <g key={`knob-${i}`}>
            <circle cx={21 + i * 88} cy="66" r="4.5" fill="#FFFFFF" stroke="var(--ink-2)" strokeWidth="1.2" />
            <circle cx={21 + i * 88} cy="82" r="4.5" fill="#FFFFFF" stroke="var(--ink-2)" strokeWidth="1.2" />
          </g>
        ))}
      </g>

      {/* concrete block walls */}
      <rect x="0" y="120" width="400" height="260" fill="#CFCAC0" />
      <g stroke="#B9B3A7" strokeWidth="1.5">
        {Array.from({ length: 8 }).map((_, row) => (
          <line key={`course-${row}`} x1="0" y1={150 + row * 30} x2="400" y2={150 + row * 30} />
        ))}
        {Array.from({ length: 9 }).map((_, row) =>
          Array.from({ length: 6 }).map((_, col) => (
            <line
              key={`joint-${row}-${col}`}
              x1={(row % 2 ? 36 : 0) + col * 72}
              y1={120 + row * 30}
              x2={(row % 2 ? 36 : 0) + col * 72}
              y2={150 + row * 30}
            />
          )),
        )}
      </g>

      {/* concrete floor */}
      <rect x="0" y="380" width="400" height="140" fill="#B5B0A6" />
      <path d="M 40 430 L 120 470 L 180 460" fill="none" stroke="#9E998F" strokeWidth="1.5" />

      {/* ===== fuse box, left wall: one row per circuit ===== */}
      <rect x="16" y="140" width="104" height="110" fill="#8D949A" stroke="var(--ink-2)" strokeWidth="2" />
      <rect x="22" y="146" width="92" height="98" fill="#A7AEB4" stroke="var(--ink-3)" strokeWidth="1" />
      {/* ratings sit beside each fuse, not on it, so the hint dot never hides them */}
      {[
        { cy: 166, amps: '15A', circuit: 'LIGHTS' },
        { cy: 196, amps: '30A', circuit: 'LIGHTS' },
        { cy: 226, amps: '20A', circuit: 'KITCHEN' },
      ].map((f) => (
        <g key={`fuse-${f.cy}`}>
          <circle cx="40" cy={f.cy} r="11" fill="#E9E2D0" stroke="var(--ink-2)" strokeWidth="1.5" />
          <circle cx="40" cy={f.cy} r="5" fill="#C9B79A" />
          <text x="58" y={f.cy - 1} fontSize="9" fontWeight="800" fill="#1F2328">
            {f.amps}
          </text>
          <text x="58" y={f.cy + 9} fontSize="7" fontWeight="700" fill="#3A4046">
            {f.circuit}
          </text>
        </g>
      ))}
      {/* conduit down from the joists */}
      <rect x="64" y="120" width="8" height="20" fill="#8D949A" stroke="var(--ink-2)" strokeWidth="1" />

      {/* ===== stapled extension cord to a bare bulb ===== */}
      <path d="M 230 100 L 330 100" stroke="#E07A2E" strokeWidth="3" fill="none" />
      {[244, 268, 292, 316].map((x) => (
        <rect key={`staple-${x}`} x={x - 3} y="96" width="6" height="8" fill="none" stroke="var(--ink-2)" strokeWidth="1.5" />
      ))}
      <path d="M 230 100 Q 216 100 216 116 L 216 150" stroke="#E07A2E" strokeWidth="3" fill="none" />
      <rect x="208" y="150" width="16" height="10" fill="#E07A2E" stroke="var(--ink-2)" strokeWidth="1" />
      <path d="M 330 100 L 340 100 L 340 112" stroke="#E07A2E" strokeWidth="3" fill="none" />
      <rect x="334" y="112" width="12" height="8" fill="var(--ink-3)" />
      <circle cx="340" cy="128" r="9" fill="var(--yellow)" stroke="var(--ink)" strokeWidth="1.5" />

      {/* ===== covered junction box ===== */}
      <rect x="336" y="186" width="28" height="28" fill="#B4BAC0" stroke="var(--ink-2)" strokeWidth="2" />
      <circle cx="342" cy="192" r="1.6" fill="var(--ink-2)" />
      <circle cx="358" cy="208" r="1.6" fill="var(--ink-2)" />
      <rect x="346" y="214" width="8" height="40" fill="#8D949A" stroke="var(--ink-2)" strokeWidth="1" />

      {/* water heater and laundry sink for atmosphere */}
      <rect x="140" y="250" width="56" height="128" rx="6" fill="#E5E1D8" stroke="var(--ink-2)" strokeWidth="2" />
      <rect x="160" y="236" width="16" height="14" fill="#8D949A" stroke="var(--ink-2)" strokeWidth="1.5" />
      <rect x="150" y="350" width="36" height="12" fill="#C9C3B6" stroke="var(--ink-3)" strokeWidth="1" />
      <rect x="236" y="290" width="80" height="34" fill="#E5E1D8" stroke="var(--ink-2)" strokeWidth="2" />
      <line x1="244" y1="324" x2="244" y2="378" stroke="var(--ink-2)" strokeWidth="2" />
      <line x1="308" y1="324" x2="308" y2="378" stroke="var(--ink-2)" strokeWidth="2" />
      <path d="M 276 290 L 276 278 Q 276 272 284 272" fill="none" stroke="var(--ink-2)" strokeWidth="3" strokeLinecap="round" />

      {/* ===== interactive hotspots ===== */}
      {hotspots.map((h) => (
        <Hotspot key={h.id} {...h} isFound={foundIds.includes(h.id)} showHint={showHint} nudge={h.id === nudgeId} onTap={onTap} />
      ))}
    </svg>
  )
}
