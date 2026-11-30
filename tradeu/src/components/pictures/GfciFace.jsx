import { Target } from '../TapQuestion'

// A GFCI outlet up close. Target ids: 'test', 'reset', 'top', 'bottom'
// (the two plug faces).
export default function GfciFace(props) {
  return (
    <svg viewBox="0 0 400 270" className="w-full h-auto select-none" role="group" aria-label="A GFCI outlet">
      <rect x="130" y="8" width="140" height="254" rx="12" fill="#FBF8F2" stroke="var(--ink-2)" strokeWidth="2.5" />
      <Target {...props} id="top" label="Top plug" cx={200} cy={58} r={34}>
        <rect x="166" y="30" width="68" height="56" rx="10" fill="#F3EEE4" stroke="var(--ink-3)" strokeWidth="1.5" />
        <rect x="182" y="44" width="6" height="18" fill="var(--ink-2)" />
        <rect x="212" y="44" width="6" height="22" fill="var(--ink-2)" />
        <path d="M 194 72 a 6 6 0 0 1 12 0 v 6 h -12 z" fill="var(--ink-2)" />
      </Target>
      <Target {...props} id="test" label="Test button" cx={170} cy={134} r={26}>
        <rect x="148" y="118" width="44" height="32" rx="5" fill="#2B2F36" />
        <text x="170" y="139" textAnchor="middle" fontSize="13" fontWeight="800" fill="#fff">TEST</text>
      </Target>
      <Target {...props} id="reset" label="Reset button" cx={230} cy={134} r={26}>
        <rect x="208" y="118" width="44" height="32" rx="5" fill="#E46A4B" />
        <text x="230" y="139" textAnchor="middle" fontSize="12" fontWeight="800" fill="#fff">RESET</text>
      </Target>
      <Target {...props} id="bottom" label="Bottom plug" cx={200} cy={212} r={34}>
        <rect x="166" y="184" width="68" height="56" rx="10" fill="#F3EEE4" stroke="var(--ink-3)" strokeWidth="1.5" />
        <rect x="182" y="198" width="6" height="18" fill="var(--ink-2)" />
        <rect x="212" y="198" width="6" height="22" fill="var(--ink-2)" />
        <path d="M 194 226 a 6 6 0 0 1 12 0 v 6 h -12 z" fill="var(--ink-2)" />
      </Target>
    </svg>
  )
}
