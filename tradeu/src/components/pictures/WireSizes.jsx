import { Target } from '../TapQuestion'

// Three copper wires cut to show their thickness, with gauge tags.
// Target ids: '14', '12', '10' (thin to thick), drawn out of order.
const WIRES = [
  { id: '12', label: '12-gauge wire', x: 80, r: 12 },
  { id: '10', label: '10-gauge wire', x: 200, r: 17 },
  { id: '14', label: '14-gauge wire', x: 320, r: 9 },
]

export default function WireSizes(props) {
  return (
    <svg viewBox="0 0 400 230" className="w-full h-auto select-none" role="group" aria-label="Three wires of different sizes">
      {WIRES.map((w) => (
        <Target key={w.id} {...props} id={w.id} label={w.label} cx={w.x} cy={110} r={46}>
          {/* insulation jacket and the copper inside, seen end-on */}
          <circle cx={w.x} cy={110} r={w.r + 9} fill="#2B2F36" />
          <circle cx={w.x} cy={110} r={w.r} fill="#C47A3A" stroke="#8A5226" strokeWidth="1.5" />
          <rect x={w.x - 34} y="176" width="68" height="24" rx="5" fill="#FBF8F2" stroke="var(--ink-2)" strokeWidth="1.5" />
          <text x={w.x} y="193" textAnchor="middle" fontSize="14" fontWeight="800" fill="#2B2F36">
            {w.id} AWG
          </text>
        </Target>
      ))}
    </svg>
  )
}
