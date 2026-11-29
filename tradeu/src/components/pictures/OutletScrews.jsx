import { Target } from '../TapQuestion'

// The back of an outlet, pulled out of the box: two silver screws on the
// left, two brass on the right, a green one at the bottom. Target ids:
// 'brass', 'silver', 'green'.
const SCREWS = [
  { id: 'silver', label: 'Silver screw', fill: '#C9CED6', x: 128, y: 92 },
  { id: 'silver', label: 'Silver screw', fill: '#C9CED6', x: 128, y: 168 },
  { id: 'brass', label: 'Brass screw', fill: '#D4A537', x: 272, y: 92 },
  { id: 'brass', label: 'Brass screw', fill: '#D4A537', x: 272, y: 168 },
  { id: 'green', label: 'Green screw', fill: '#2E9D57', x: 200, y: 236 },
]

export default function OutletScrews(props) {
  return (
    <svg viewBox="0 0 400 270" className="w-full h-auto select-none" role="group" aria-label="The back of an outlet">
      {/* mounting strap */}
      <rect x="182" y="8" width="36" height="254" rx="6" fill="#B9BEC6" stroke="var(--ink-2)" strokeWidth="2" />
      {/* outlet body */}
      <rect x="132" y="40" width="136" height="180" rx="18" fill="#FBF8F2" stroke="var(--ink-2)" strokeWidth="2.5" />
      <rect x="160" y="70" width="80" height="120" rx="10" fill="#EFEAE0" stroke="var(--ink-3)" strokeWidth="1.5" />
      {SCREWS.map((s, i) => (
        <Target key={i} {...props} id={s.id} label={s.label} cx={s.x} cy={s.y} r={22}>
          <circle cx={s.x} cy={s.y} r="22" fill="transparent" />
          <circle cx={s.x} cy={s.y} r="13" fill={s.fill} stroke="var(--ink-2)" strokeWidth="2" />
          <line x1={s.x - 7} y1={s.y} x2={s.x + 7} y2={s.y} stroke="var(--ink-2)" strokeWidth="2.5" strokeLinecap="round" />
        </Target>
      ))}
    </svg>
  )
}
