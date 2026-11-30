import Hotspot from './Hotspot'

// The Patels' kitchen remodel, walls open (Level 1, Lesson 10: wire size).
// Violations: 14-gauge cable feeding the 20-amp counter outlets, and a
// cable run through a hole right at the edge of a stud with no metal
// plate to stop drywall screws.
export const hotspots = [
  {
    id: 'kr2-thin-cable',
    label: '14/2 cable on the 20-amp counter circuit',
    isViolation: true,
    explanation: '14-gauge is only good for 15 amps. A 20-amp counter circuit needs 12-gauge.',
    cx: 130,
    cy: 262,
  },
  {
    // REVIEW: cable within 1-1/4 in. of the stud face needs a steel plate.
    id: 'kr2-edge-hole',
    label: 'Cable through a hole at the edge of a stud',
    isViolation: true,
    explanation: 'Cable that close to the edge needs a metal plate over it, or a drywall screw can go right through it.',
    cx: 268,
    cy: 176,
  },
  {
    id: 'kr2-good-cable',
    label: '12/2 cable to the outlet box',
    isViolation: false,
    explanation: '12-gauge on the 20-amp counter outlets. Exactly right.',
    cx: 214,
    cy: 290,
  },
  {
    id: 'kr2-range-cable',
    label: 'Thick cable for the range',
    isViolation: false,
    explanation: 'A big appliance gets a big cable on its own circuit. Good to go.',
    cx: 352,
    cy: 330,
  },
]

const STUDS = [40, 110, 180, 250, 320]

export default function KitchenRemodel({ onTap, foundIds = [], showHint = false, nudgeId = null }) {
  return (
    <svg viewBox="0 0 400 520" className="w-full h-auto select-none" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="400" height="34" fill="#EAE3D5" stroke="var(--border)" strokeWidth="1" />
      {/* open wall: insulation-backed cavities and studs */}
      <rect x="0" y="34" width="400" height="346" fill="#E9D7B8" />
      <rect x="0" y="34" width="400" height="12" fill="#C9A77C" stroke="var(--ink-2)" strokeWidth="1.5" />
      <rect x="0" y="368" width="400" height="12" fill="#C9A77C" stroke="var(--ink-2)" strokeWidth="1.5" />
      {STUDS.map((x) => (
        <rect key={x} x={x} y="46" width="22" height="322" fill="#D9B88B" stroke="#A8865C" strokeWidth="1.5" />
      ))}

      {/* 12/2 cable (yellow) into a counter outlet box */}
      <path d="M 0 140 L 400 140" stroke="#E8C547" strokeWidth="5" />
      <path d="M 214 140 L 214 276" stroke="#E8C547" strokeWidth="5" />
      <rect x="202" y="276" width="24" height="32" fill="#4E8FD6" stroke="var(--ink-2)" strokeWidth="1.5" />
      <text x="214" y="132" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--ink-2)">12/2</text>

      {/* 14/2 cable (white) into the other counter box, tagged on the box */}
      <path d="M 0 200 L 130 200 L 130 248" stroke="#F4F1EA" strokeWidth="4" fill="none" />
      <path d="M 0 200 L 130 200 L 130 248" stroke="var(--ink-3)" strokeWidth="1" fill="none" />
      <rect x="118" y="248" width="24" height="32" fill="#4E8FD6" stroke="var(--ink-2)" strokeWidth="1.5" />
      <text x="70" y="192" textAnchor="middle" fontSize="11" fontWeight="700" fill="var(--ink-2)">14/2</text>
      <rect x="104" y="288" width="52" height="16" rx="3" fill="#fff" stroke="var(--ink-2)" strokeWidth="1" />
      <text x="130" y="300" textAnchor="middle" fontSize="10" fontWeight="700" fill="var(--red)">20A counter</text>

      {/* cable through a hole right at a stud's front edge */}
      <path d="M 180 176 L 400 176" stroke="#E8C547" strokeWidth="5" />
      <circle cx="262" cy="176" r="5" fill="none" stroke="#8A6845" strokeWidth="1.5" />

      {/* range cable (thick, gray) low on the right */}
      <path d="M 400 300 Q 360 300 352 330 L 352 368" stroke="#5C6670" strokeWidth="8" fill="none" />

      {/* floor + counter base */}
      <rect x="0" y="380" width="400" height="140" fill="#CFCBC2" />
      <rect x="60" y="400" width="260" height="20" fill="#FFFFFF" stroke="var(--ink-2)" strokeWidth="1.5" />

      {hotspots.map((h) => (
        <Hotspot key={h.id} {...h} isFound={foundIds.includes(h.id)} showHint={showHint} nudge={h.id === nudgeId} onTap={onTap} />
      ))}
    </svg>
  )
}
