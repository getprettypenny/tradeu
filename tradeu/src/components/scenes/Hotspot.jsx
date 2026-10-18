// Shared interactive tap target used by every room scene. Before a tap,
// every fixture, violation or not, gets the same quiet neutral marker,
// so nothing gives away which ones are wrong. After a tap, the ring
// reveals the answer: red for a violation, green for up to code.
//
// `showHint` is decided by Lesson.jsx (gated on how many rooms this
// browser has ever seen -- lib/progress.js) so it only plays for
// someone's first few rooms ever, not forever. It runs for the whole
// scene rather than fading on a timer: it stops the moment THIS
// hotspot is tapped (it switches to the isFound branch below), which
// is a clearer "got it" signal than an arbitrary timeout.
//
// `nudge` reuses the same yellow ring on ONE hotspot: Lesson.jsx sets it
// on the next unfound violation when a player has gone a while without
// a find (or from the start, on a guided tutorial room), so nobody is
// left stuck behind a locked Continue button.
export default function Hotspot({ id, label, isViolation, explanation, code, cx, cy, isFound, showHint, nudge, onTap }) {
  const tap = () => onTap({ id, label, isViolation, explanation, code })

  return (
    <g
      onClick={tap}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          tap()
        }
      }}
      style={{ cursor: 'pointer' }}
      role="button"
      tabIndex={0}
      aria-label={label}
    >
      {/* transparent tap area, larger than the visual so it's easy to hit */}
      <circle cx={cx} cy={cy} r={22} fill="transparent" />

      {isFound ? (
        <circle
          cx={cx}
          cy={cy}
          r={18}
          fill="none"
          stroke={isViolation ? 'var(--red)' : 'var(--green)'}
          strokeWidth={2.5}
        />
      ) : (
        <>
          {(showHint || nudge) && (
            <>
              <circle
                cx={cx}
                cy={cy}
                r={16}
                fill="none"
                stroke="var(--yellow)"
                strokeWidth={2.5}
                className="hotspot-hint-ring"
              />
              <circle cx={cx} cy={cy} r={5} fill="var(--yellow)" className="hotspot-hint-dot" />
            </>
          )}
          {nudge && (
            // Spelled out, not just a ring: says what to do, not only where.
            // Sits below the hotspot when it's too close to the top edge.
            <g pointerEvents="none">
              <rect
                x={cx - 30}
                y={cy < 60 ? cy + 26 : cy - 48}
                width="60"
                height="20"
                fill="var(--yellow)"
                stroke="#090b0e"
                strokeWidth="1.5"
              />
              <text
                x={cx}
                y={cy < 60 ? cy + 40 : cy - 34}
                textAnchor="middle"
                fontSize="11"
                fontWeight="700"
                fill="#090b0e"
              >
                Tap here
              </text>
            </g>
          )}
          <circle
            cx={cx}
            cy={cy}
            r={18}
            fill="none"
            stroke="var(--ink-3)"
            strokeWidth={2}
            strokeDasharray="3 4"
            opacity={0.55}
            className="hotspot-pulse"
          />
        </>
      )}
    </g>
  )
}
