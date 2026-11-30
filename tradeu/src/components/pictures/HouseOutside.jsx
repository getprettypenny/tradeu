import { Target } from '../TapQuestion'

// The side of a house where the power comes in. Target ids: 'meter',
// 'rod' (ground rod), 'hose' (hose spigot), 'ac' (AC unit).
export default function HouseOutside(props) {
  return (
    <svg viewBox="0 0 400 270" className="w-full h-auto select-none" role="group" aria-label="The outside of a house">
      <rect x="0" y="0" width="400" height="200" fill="#E7DCC6" />
      <g stroke="#D3C6AC" strokeWidth="1.5">
        {Array.from({ length: 10 }).map((_, i) => (
          <line key={i} x1="0" y1={10 + i * 20} x2="400" y2={10 + i * 20} />
        ))}
      </g>
      <rect x="0" y="200" width="400" height="70" fill="#7FA66A" />
      <rect x="0" y="200" width="400" height="8" fill="#8A6845" />

      {/* service drop + meter, with a copper wire down to the rod */}
      <line x1="120" y1="0" x2="120" y2="50" stroke="var(--ink-2)" strokeWidth="3" />
      <Target {...props} id="meter" label="Electric meter" cx={120} cy={84} r={30}>
        <rect x="100" y="56" width="40" height="58" rx="6" fill="#C9CED6" stroke="var(--ink-2)" strokeWidth="2" />
        <circle cx="120" cy="80" r="13" fill="#E9F1F7" stroke="var(--ink-2)" strokeWidth="1.5" />
      </Target>
      <path d="M 120 114 L 120 190 L 160 190 L 160 214" stroke="#C47A3A" strokeWidth="3" fill="none" />
      <Target {...props} id="rod" label="Ground rod" cx={160} cy={224} r={22}>
        <rect x="156" y="208" width="8" height="40" fill="#C47A3A" stroke="var(--ink-2)" strokeWidth="1" />
        <rect x="152" y="210" width="16" height="6" rx="2" fill="#9AA3AD" stroke="var(--ink-2)" strokeWidth="1" />
      </Target>

      <Target {...props} id="hose" label="Hose spigot" cx={250} cy={150} r={22}>
        <rect x="240" y="142" width="20" height="10" rx="2" fill="#B9BEC6" stroke="var(--ink-2)" strokeWidth="1.5" />
        <circle cx="250" cy="140" r="6" fill="#E46A4B" stroke="var(--ink-2)" strokeWidth="1.5" />
        <path d="M 252 152 L 252 162" stroke="#B9BEC6" strokeWidth="5" />
      </Target>

      <Target {...props} id="ac" label="AC unit" cx={340} cy={200} r={40}>
        <rect x="300" y="166" width="80" height="70" rx="6" fill="#D6D3CE" stroke="var(--ink-2)" strokeWidth="2" />
        <circle cx="340" cy="200" r="24" fill="none" stroke="var(--ink-2)" strokeWidth="2" />
        <path d="M 340 200 L 352 186 M 340 200 L 326 210 M 340 200 L 350 216" stroke="var(--ink-2)" strokeWidth="2" />
      </Target>
    </svg>
  )
}
