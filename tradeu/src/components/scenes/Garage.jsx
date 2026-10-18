import Hotspot from './Hotspot'
import { OutletIcon, GfciOutletIcon, SwitchIcon } from './fixtures'

// Drawn with hard, square edges only: no rx anywhere in this scene.
export const hotspots = [
  {
    id: 'garage-door-outlet',
    label: 'Standard outlet by the garage door',
    isViolation: true,
    explanation: 'Garage outlets need GFCI protection. This one has none.',
    code: 'NEC 210.8',
    cx: 215,
    cy: 305,
  },
  {
    id: 'garage-blocked-panel',
    label: 'Breaker panel behind stacked boxes',
    isViolation: true,
    explanation: 'Keep the space in front of a panel clear so you can reach it fast.',
    code: 'NEC 110.26',
    cx: 40,
    cy: 140,
  },
  {
    id: 'garage-workbench-gfci-outlet',
    label: 'GFCI outlet over the workbench',
    isViolation: false,
    explanation: 'GFCI protected, right where the power tools plug in. Nailed it.',
    cx: 150,
    cy: 285,
  },
  {
    id: 'garage-light-switch',
    label: 'Light switch',
    isViolation: false,
    explanation: "Switches don't need GFCI. This one's good.",
    cx: 106,
    cy: 164,
  },
]

export default function Garage({ onTap, foundIds = [], showHint = false, nudgeId = null }) {
  return (
    <svg
      viewBox="0 0 400 520"
      className="w-full h-auto select-none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* ceiling */}
      <rect x="0" y="0" width="400" height="34" fill="#EAE3D5" stroke="var(--border)" strokeWidth="1" />

      {/* shop light */}
      <g>
        <rect x="150" y="10" width="100" height="10" fill="var(--yellow)" stroke="var(--ink)" strokeWidth="1.5" />
        <line x1="160" y1="0" x2="160" y2="10" stroke="var(--ink-2)" strokeWidth="1.5" />
        <line x1="240" y1="0" x2="240" y2="10" stroke="var(--ink-2)" strokeWidth="1.5" />
      </g>

      {/* walls */}
      <rect x="0" y="34" width="400" height="346" fill="#F0EBE0" />

      {/* concrete floor with expansion joints */}
      <rect x="0" y="380" width="400" height="140" fill="#D6D2C9" />
      <g stroke="var(--border)" strokeWidth="1.5">
        <line x1="133" y1="380" x2="133" y2="520" />
        <line x1="266" y1="380" x2="266" y2="520" />
        <line x1="0" y1="455" x2="400" y2="455" />
      </g>

      {/* baseboard */}
      <rect x="0" y="376" width="400" height="6" fill="var(--ink-3)" opacity="0.4" />

      {/* ===== breaker panel, far left ===== */}
      <rect x="14" y="96" width="52" height="104" fill="#C9CDD2" stroke="var(--ink-2)" strokeWidth="2" />
      <rect x="20" y="104" width="40" height="88" fill="#DDE1E5" stroke="var(--ink-3)" strokeWidth="1" />
      {Array.from({ length: 6 }).map((_, i) => (
        <g key={`brk-${i}`}>
          <rect x="24" y={110 + i * 13} width="14" height="7" fill="var(--ink-3)" />
          <rect x="42" y={110 + i * 13} width="14" height="7" fill="var(--ink-3)" />
        </g>
      ))}

      {/* storage boxes stacked right in front of the panel */}
      <g stroke="var(--ink-2)" strokeWidth="2">
        <rect x="6" y="300" width="78" height="80" fill="#D9A86C" />
        <rect x="12" y="236" width="66" height="64" fill="#E3B57A" />
        <rect x="18" y="178" width="54" height="58" fill="#D9A86C" />
      </g>
      <g stroke="#B9874C" strokeWidth="3">
        <line x1="45" y1="300" x2="45" y2="322" />
        <line x1="45" y1="236" x2="45" y2="256" />
        <line x1="45" y1="178" x2="45" y2="196" />
      </g>

      {/* ===== workbench + pegboard ===== */}
      <rect x="92" y="200" width="112" height="60" fill="#E9D9BC" stroke="var(--ink-2)" strokeWidth="2" />
      <g fill="var(--ink-3)" opacity="0.5">
        {Array.from({ length: 5 }).map((_, row) =>
          Array.from({ length: 10 }).map((_, col) => (
            <rect key={`peg-${row}-${col}`} x={99 + col * 11} y={207 + row * 11} width="2" height="2" />
          )),
        )}
      </g>
      {/* hammer */}
      <rect x="112" y="214" width="4" height="34" fill="#B9874C" />
      <rect x="104" y="210" width="20" height="8" fill="var(--ink-2)" />
      {/* wrench */}
      <rect x="140" y="212" width="5" height="38" fill="var(--ink-3)" />
      <rect x="136" y="208" width="13" height="7" fill="var(--ink-3)" />
      {/* bright toolbox */}
      <rect x="166" y="230" width="30" height="18" fill="var(--red)" stroke="var(--ink-2)" strokeWidth="1.5" />
      <rect x="174" y="224" width="14" height="6" fill="none" stroke="var(--ink-2)" strokeWidth="1.5" />

      {/* bench */}
      <rect x="92" y="300" width="112" height="10" fill="#C9A577" stroke="var(--ink-2)" strokeWidth="2" />
      <rect x="98" y="310" width="8" height="70" fill="#C9A577" stroke="var(--ink-2)" strokeWidth="1.5" />
      <rect x="190" y="310" width="8" height="70" fill="#C9A577" stroke="var(--ink-2)" strokeWidth="1.5" />
      <rect x="106" y="346" width="84" height="6" fill="#C9A577" stroke="var(--ink-2)" strokeWidth="1.5" />

      {/* ===== garage door, right ===== */}
      <rect x="232" y="116" width="160" height="264" fill="#FFFFFF" stroke="var(--ink-2)" strokeWidth="2" />
      {Array.from({ length: 4 }).map((_, i) => (
        <line
          key={`panel-${i}`}
          x1="232"
          y1={116 + (i + 1) * 52.8}
          x2="392"
          y2={116 + (i + 1) * 52.8}
          stroke="var(--ink-3)"
          strokeWidth="1.5"
        />
      ))}
      {Array.from({ length: 4 }).map((_, i) => (
        <rect
          key={`gwin-${i}`}
          x={242 + i * 37}
          y="128"
          width="30"
          height="28"
          fill="#CFE6EE"
          stroke="var(--ink-2)"
          strokeWidth="1.5"
        />
      ))}
      <rect x="302" y="352" width="20" height="5" fill="var(--ink-2)" />

      {/* ===== hotspot fixtures (visuals) ===== */}
      <OutletIcon x={205} y={291} square />
      <GfciOutletIcon x={140} y={271} square />
      <SwitchIcon x={96} y={150} square />

      {/* ===== interactive hotspots ===== */}
      {hotspots.map((h) => (
        <Hotspot
          key={h.id}
          {...h}
          isFound={foundIds.includes(h.id)}
          showHint={showHint}
          nudge={h.id === nudgeId}
          onTap={onTap}
        />
      ))}
    </svg>
  )
}
