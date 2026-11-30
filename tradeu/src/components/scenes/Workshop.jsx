import Hotspot from './Hotspot'
import { GfciOutletIcon, SwitchIcon } from './fixtures'

// Mr. Hassan's workshop (Level 1, Lesson 9: grounding).
// Violations: a saw whose plug has its ground prong broken off, and an
// outlet the plug-in tester says has no ground ("open ground").
export const hotspots = [
  {
    id: 'ws-broken-prong',
    label: 'Saw plug with the ground prong broken off',
    isViolation: true,
    explanation: 'Without that round prong, a fault in the saw can leave its metal body live while you’re holding it.',
    cx: 118,
    cy: 330,
  },
  {
    id: 'ws-open-ground',
    label: 'Outlet tester showing “open ground”',
    isViolation: true,
    explanation: 'The tester says this outlet has no ground connection, so its third hole does nothing.',
    cx: 290,
    cy: 236,
  },
  {
    id: 'ws-gfci',
    label: 'GFCI outlet by the workbench',
    isViolation: false,
    explanation: 'A grounded GFCI outlet, great for power tools. Good to go.',
    cx: 190,
    cy: 236,
  },
  {
    id: 'ws-switch',
    label: 'Light switch',
    isViolation: false,
    explanation: 'Just a light switch. Nothing wrong here.',
    cx: 372,
    cy: 180,
  },
]

export default function Workshop({ onTap, foundIds = [], showHint = false, nudgeId = null }) {
  return (
    <svg viewBox="0 0 400 520" className="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="400" height="34" fill="#EAE3D5" stroke="var(--border)" strokeWidth="1" />
      <rect x="0" y="34" width="400" height="346" fill="#E4DCCB" />
      <rect x="150" y="12" width="100" height="10" rx="5" fill="var(--yellow)" stroke="var(--ink)" strokeWidth="1.5" />

      {/* pegboard with tools */}
      <rect x="30" y="60" width="200" height="130" fill="#C9A77C" stroke="var(--ink-2)" strokeWidth="2" />
      <g fill="#A8865C">
        {Array.from({ length: 9 }).map((_, i) =>
          Array.from({ length: 5 }).map((__, j) => <circle key={`${i}-${j}`} cx={45 + i * 21} cy={75 + j * 25} r="2" />),
        )}
      </g>
      <rect x="54" y="84" width="10" height="56" rx="3" fill="#7C9CB8" stroke="var(--ink-2)" strokeWidth="1.5" />
      <path d="M 100 84 L 120 84 L 120 92 L 112 92 L 112 140 L 108 140 L 108 92 L 100 92 Z" fill="#9AA3AD" stroke="var(--ink-2)" strokeWidth="1.5" />
      <circle cx="170" cy="112" r="22" fill="none" stroke="#E46A4B" strokeWidth="5" />

      {/* workbench */}
      <rect x="20" y="290" width="300" height="18" fill="#B48A5E" stroke="var(--ink-2)" strokeWidth="2" />
      <rect x="30" y="308" width="14" height="72" fill="#8A6845" />
      <rect x="296" y="308" width="14" height="72" fill="#8A6845" />

      {/* circular saw on the bench, its plug lying in front with only two prongs */}
      <rect x="40" y="262" width="56" height="28" rx="6" fill="#E9B23F" stroke="var(--ink-2)" strokeWidth="2" />
      <circle cx="68" cy="276" r="10" fill="#C9CED6" stroke="var(--ink-2)" strokeWidth="1.5" />
      <path d="M 96 276 Q 120 290 118 318" fill="none" stroke="var(--ink-2)" strokeWidth="2.5" />
      <rect x="108" y="318" width="20" height="16" rx="3" fill="#2B2F36" />
      <rect x="111" y="334" width="3" height="8" fill="#C9CED6" />
      <rect x="122" y="334" width="3" height="8" fill="#C9CED6" />

      {/* GFCI outlet above the bench */}
      <GfciOutletIcon x={180} y={222} />

      {/* outlet with a plug-in tester: one amber light means open ground */}
      <rect x="276" y="216" width="28" height="40" rx="3" fill="#FFE58A" stroke="var(--ink-2)" strokeWidth="2" />
      <circle cx="284" cy="226" r="3" fill="#F2A541" />
      <circle cx="290" cy="226" r="3" fill="#D6D3CE" />
      <circle cx="296" cy="226" r="3" fill="#D6D3CE" />

      <SwitchIcon x={362} y={166} />

      {/* concrete floor */}
      <rect x="0" y="380" width="400" height="140" fill="#BDB8AF" />
      <rect x="0" y="376" width="400" height="6" fill="var(--ink-3)" opacity="0.4" />

      {hotspots.map((h) => (
        <Hotspot key={h.id} {...h} isFound={foundIds.includes(h.id)} showHint={showHint} nudge={h.id === nudgeId} onTap={onTap} />
      ))}
    </svg>
  )
}
