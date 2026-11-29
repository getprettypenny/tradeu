// Volt, the little lightning bolt who cheers players on mid-lesson
// (a combo, halfway, the last question, a first mistake). Lesson picks
// the moment and the mood; this draws Volt and the speech bubble.
//
// Moods:
//   cheer      jumps with both arms up and sparks fly (combos, last one)
//   go         bounces and pumps a fist (halfway)
//   encourage  tilts its head and gives a little wave (after a mistake)
// Every mood also bobs and blinks while it's on screen. The animations
// live in index.css (.volt-*), and stop for prefers-reduced-motion.
export default function Coach({ text, mood = 'go' }) {
  const happy = mood !== 'encourage'
  return (
    <div className="volt-enter flex items-end gap-2" role="status" aria-live="polite">
      <svg viewBox="-8 -6 66 72" width="60" height="66" aria-hidden="true" className={`shrink-0 overflow-visible volt-${mood}`}>
        {mood === 'cheer' && (
          <g className="volt-sparks" fill="var(--yellow)">
            <path d="M-6 6 l2 -5 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 z" />
            <path d="M54 2 l1.6 -4 l1.6 4 l4 1.6 l-4 1.6 l-1.6 4 l-1.6 -4 l-4 -1.6 z" />
            <path d="M52 40 l1.4 -3.5 l1.4 3.5 l3.5 1.4 l-3.5 1.4 l-1.4 3.5 l-1.4 -3.5 l-3.5 -1.4 z" />
          </g>
        )}
        <g className="volt-body">
          {/* arms sit behind the body; each is a dark outline under a
              yellow stroke so it shows on light and dark backgrounds */}
          {[
            ['volt-arm-left', mood === 'cheer' ? 'M14 30 L2 14' : 'M14 34 L3 42'],
            ['volt-arm-right', mood === 'cheer' ? 'M38 24 L50 8' : mood === 'go' ? 'M38 24 L50 14' : 'M38 24 L50 16'],
          ].map(([cls, d]) => (
            <g key={cls} className={cls} strokeLinecap="round" fill="none">
              <path d={d} stroke="#090b0e" strokeWidth="7" />
              <path d={d} stroke="var(--yellow)" strokeWidth="3.5" />
            </g>
          ))}
          <path
            d="M32 0 L6 34 H22 L15 62 L46 22 H30 Z"
            fill="var(--yellow)"
            stroke="#090b0e"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          <g className="volt-eyes" fill="#090b0e">
            <circle cx="21" cy="25" r="3" />
            <circle cx="31" cy="25" r="3" />
            <circle cx="22" cy="24" r="1" fill="#fff" />
            <circle cx="32" cy="24" r="1" fill="#fff" />
          </g>
          {happy ? (
            <path d="M20 30 Q26 38 32 30 Z" fill="#090b0e" />
          ) : (
            <path d="M21 31 Q26 35 31 31" fill="none" stroke="#090b0e" strokeWidth="2.2" strokeLinecap="round" />
          )}
        </g>
      </svg>
      <div
        className="volt-bubble flex-1 rounded-2xl rounded-bl-sm px-3 py-2 text-sm font-semibold"
        style={{ background: 'var(--surface)', border: '1px solid var(--yellow)', color: 'var(--ink)' }}
      >
        {text}
      </div>
    </div>
  )
}
