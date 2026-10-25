import ToolReward from './ToolReward'

// When the tap that's showing is the one that cleared the room, Lesson
// passes `completeMessage` and `onNext`: the sheet then celebrates and
// moves straight on, instead of "Got it" followed by a separate Continue
// button further down the screen.
//
// The sheet is fixed to the screen: the game frame can be
// taller than a short in-app browser, and an absolute sheet then put
// "Next room" below the fold where nobody saw it.
export default function FeedbackSheet({ hotspot, onClose, completeMessage, reward, nextLabel, onNext }) {
  const open = Boolean(hotspot)

  return (
    <div
      className={`fixed inset-0 z-20 flex items-end justify-center transition-opacity duration-200 ${
        open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      aria-hidden={!open}
    >
      <button
        type="button"
        aria-label="Dismiss"
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      <div
        className={`relative w-full max-w-[430px] max-h-[90dvh] overflow-y-auto rounded-t-3xl p-5 pb-7 shadow-[0_-8px_24px_rgba(0,0,0,0.12)] transition-transform duration-200 ${
          open ? 'translate-y-0' : 'translate-y-full'
        }`}
        style={{ background: 'var(--surface)', borderTop: '1px solid var(--border)' }}
      >
        {hotspot && (
          <>
            <div className="flex items-center gap-2 mb-2">
              <span
                className="inline-flex items-center justify-center w-7 h-7 rounded-full text-white text-sm font-bold shrink-0"
                style={{ background: hotspot.isViolation ? 'var(--red)' : 'var(--green)' }}
              >
                {hotspot.isViolation ? '!' : '✓'}
              </span>
              <h2
                className="text-base font-semibold"
                style={{ fontFamily: "'Space Grotesk', sans-serif" }}
              >
                {hotspot.isViolation ? 'Code violation' : 'Up to code'}
              </h2>
            </div>

            <p className="text-sm font-medium mb-1">{hotspot.label}</p>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--ink-2)' }}>
              {hotspot.explanation}
            </p>
            {hotspot.code && (
              <p
                className="text-xs font-semibold uppercase tracking-wide mt-1.5"
                style={{ color: 'var(--ink-3)' }}
              >
                {hotspot.code}
              </p>
            )}

            {completeMessage && (
              <p
                className="pop-in mt-4 rounded-xl p-3 text-sm font-semibold"
                style={{ background: 'var(--green-soft)', color: 'var(--green)', border: '1px solid var(--green)' }}
              >
                🎉 {completeMessage}
                {reward && <ToolReward reward={reward} />}
              </p>
            )}

            <button
              type="button"
              onClick={onNext ?? onClose}
              className="mt-4 w-full rounded-xl py-2.5 text-sm font-semibold"
              style={{ background: 'var(--yellow)', color: '#090b0e' }}
            >
              {onNext ? nextLabel : 'Got it'}
            </button>
          </>
        )}
      </div>
    </div>
  )
}
