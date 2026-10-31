import { useRef, useState } from 'react'
import { captureLead } from '../lib/leads'
import { submitLead } from '../lib/formspree'
import { isSyncAvailable } from '../lib/supabase'

const inputStyle = {
  background: 'var(--surface-2)',
  border: '1px solid var(--border)',
  color: 'var(--ink)',
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

// Accounts only exist when Supabase is configured in the build; only
// then does captureLead also send a sign-in link.
const ACCOUNTS_ON = isSyncAvailable()

const PERSONAS = [
  { id: 'diy', label: '🔨 DIY at home' },
  { id: 'hobby', label: '🔌 Hobby' },
  { id: 'student', label: '📚 Studying to be an electrician' },
]

function SubmitButton({ disabled, status, label }) {
  const off = disabled || status === 'submitting'
  return (
    <button
      type="submit"
      disabled={off}
      className="rounded-xl py-3 text-sm font-bold mt-1"
      style={{ background: 'var(--yellow)', color: '#090b0e', opacity: off ? 0.6 : 1 }}
    >
      {status === 'submitting' ? 'Sending…' : label}
    </button>
  )
}

function ErrorLine({ status }) {
  if (status !== 'error') return null
  return (
    <p className="text-xs" style={{ color: 'var(--red)' }}>
      Something went wrong. Mind trying again?
    </p>
  )
}

function PrivacyLink() {
  return (
    <a href="/privacy" target="_blank" rel="noopener" className="underline">
      Privacy policy
    </a>
  )
}

// The headline uses the score they just earned, so the ask feels like a
// result rather than a toll gate.
function Headline({ score }) {
  if (!score?.correct) return 'You inspected all 3 rooms. 🔥'
  if (score.correct === score.total) return `You found all ${score.total} violations. 🔥`
  return `You found ${score.correct} of ${score.total} violations.`
}

// Bottom sheet with no close button: backdrop tap does nothing and
// dragging it down always rubber-bands back. The only way out without
// an email is the "Keep playing" link, shown when the caller passes
// onSkip.
//
// Two steps. Step 1 asks only for an email, pitched as saving their
// toolbox and streak: the earlier one-step card asked for email + ZIP
// for a training-program match and converted 2 of ~43 players. Step 2
// then offers the program match as an opt-in, with the ZIP and the
// consent to share, so a program lead is someone who asked for it.
//
// onSaved fires when step 1's email is in, onProgramOptIn when step 2
// is, and onDone when the player leaves the card after step 1.
export default function CaptureSheet({
  visible,
  onSaved,
  onProgramOptIn,
  onDone,
  onSkip,
  score,
  introVariant,
  persona,
  onPersona,
  tools = [],
}) {
  const [step, setStep] = useState('email') // email | program | matched
  const [email, setEmail] = useState('')
  const [zip, setZip] = useState('')
  const [status, setStatus] = useState('idle') // idle | submitting | error
  const [dragY, setDragY] = useState(0)
  const dragging = useRef(false)

  const common = {
    trade: 'electrical',
    score: score ? `${score.correct}/${score.total}` : '',
    intro: introVariant ?? '',
  }

  async function handleEmailSubmit(e) {
    e.preventDefault()
    if (!isValidEmail(email)) return
    setStatus('submitting')
    try {
      await captureLead({ email, ...common, source: 'save-progress', persona: persona ?? '' })
      setStatus('idle')
      setStep('program')
      onSaved?.()
    } catch {
      setStatus('error')
    }
  }

  async function handleZipSubmit(e) {
    e.preventDefault()
    if (!/^\d{5}$/.test(zip)) return
    setStatus('submitting')
    try {
      await submitLead({ email, zip, ...common, source: 'program-match', persona: persona ?? '' })
      setStatus('idle')
      setStep('matched')
      onProgramOptIn?.()
    } catch {
      setStatus('error')
    }
  }

  function handlePointerDown(e) {
    dragging.current = { startY: e.clientY }
  }
  function handlePointerMove(e) {
    if (!dragging.current) return
    const delta = e.clientY - dragging.current.startY
    if (delta > 0) setDragY(Math.min(delta * 0.4, 70))
  }
  function handlePointerUp() {
    dragging.current = false
    setDragY(0) // always rubber-bands back: this sheet never actually closes
  }

  return (
    <div
      className="fixed inset-0 z-30 flex items-end justify-center"
      style={{
        background: 'rgba(0,0,0,0.5)',
        opacity: visible ? 1 : 0,
        pointerEvents: visible ? 'auto' : 'none',
        transition: 'opacity 200ms ease-out',
      }}
      aria-hidden={!visible}
    >
      <div
        className="relative w-full max-w-[430px] max-h-[90dvh] overflow-y-auto rounded-t-3xl p-5 pb-7 shadow-[0_-8px_24px_rgba(0,0,0,0.15)]"
        style={{
          background: 'var(--surface)',
          borderTop: '1px solid var(--border)',
          transform: visible ? `translateY(${dragY}px)` : 'translateY(100%)',
          transition: dragging.current ? 'none' : 'transform 320ms cubic-bezier(0.32,0.72,0,1)',
          touchAction: 'none',
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      >
        <div className="w-10 h-1.5 rounded-full mx-auto mb-4" style={{ background: 'var(--border)' }} />

        {onSkip && step === 'email' && (
          <button
            type="button"
            onClick={onSkip}
            className="absolute right-5 top-4 text-xs font-semibold"
            style={{ color: 'var(--ink-2)' }}
          >
            Keep playing
          </button>
        )}

        {step === 'email' && (
          <form onSubmit={handleEmailSubmit} className="flex flex-col gap-2.5">
            <h3 className="text-lg font-semibold" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              <Headline score={score} />
            </h3>
            {tools.length > 0 && (
              <p className="text-sm font-semibold" style={{ color: 'var(--yellow-bright)' }}>
                {tools.map((t) => t.emoji).join(' ')}{' '}
                <span className="font-normal" style={{ color: 'var(--ink-2)' }}>
                  {tools.length} {tools.length === 1 ? 'tool' : 'tools'} earned
                </span>
              </p>
            )}
            <p className="text-sm mb-1" style={{ color: 'var(--ink-2)' }}>
              {ACCOUNTS_ON
                ? "Save your toolbox and streak, and we'll email you when new rooms drop."
                : "Get an email when new rooms drop."}
            </p>
            <input
              required
              type="email"
              autoComplete="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-xl px-3.5 py-2.5 text-sm outline-none"
              style={inputStyle}
            />
            <SubmitButton
              disabled={!isValidEmail(email)}
              status={status}
              label={ACCOUNTS_ON ? 'Save my progress' : 'Email me new rooms'}
            />
            <ErrorLine status={status} />
            <p className="text-[11px] leading-snug" style={{ color: 'var(--ink-3)' }}>
              {ACCOUNTS_ON && 'We’ll email you a sign-in link that saves your progress, plus game updates. '}
              {!ACCOUNTS_ON && 'We’ll email you game updates. '}
              Unsubscribe anytime.{' '}
              <PrivacyLink />
            </p>
          </form>
        )}

        {step === 'program' && (
          <form onSubmit={handleZipSubmit} className="flex flex-col gap-2.5">
            <h3 className="text-lg font-semibold" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              ✅ {ACCOUNTS_ON ? 'Saved! Check your email.' : "You're on the list!"}
            </h3>
            {onPersona && (
              <div>
                <p className="text-xs font-semibold mb-1.5" style={{ color: 'var(--ink-3)' }}>
                  What brings you here? (optional)
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {PERSONAS.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onPersona(p.id)}
                      className="rounded-full px-3 py-1.5 text-xs font-semibold"
                      style={
                        persona === p.id
                          ? { background: 'var(--yellow)', color: '#090b0e', border: '1px solid var(--yellow)' }
                          : { background: 'var(--surface-2)', color: 'var(--ink-2)', border: '1px solid var(--border)' }
                      }
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="rounded-2xl p-4 mt-1 flex flex-col gap-2.5" style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
              <p className="text-sm font-semibold">⚡ Thinking about becoming an electrician?</p>
              <p className="text-sm" style={{ color: 'var(--ink-2)' }}>
                You might be a natural. Get matched with electrician training programs near you. It's free.
              </p>
              <input
                placeholder="ZIP code"
                autoComplete="postal-code"
                maxLength={5}
                inputMode="numeric"
                value={zip}
                onChange={(e) => setZip(e.target.value.replace(/\D/g, ''))}
                className="rounded-xl px-3.5 py-2.5 text-sm outline-none"
                style={{ ...inputStyle, background: 'var(--surface)' }}
              />
              <SubmitButton disabled={!/^\d{5}$/.test(zip)} status={status} label="Match me with programs" />
              <ErrorLine status={status} />
              <p className="text-[11px] leading-snug" style={{ color: 'var(--ink-3)' }}>
                By tapping, you agree we can share your email and ZIP with training programs near you. <PrivacyLink />
              </p>
            </div>
            <button
              type="button"
              onClick={onDone}
              className="py-2 text-sm font-semibold"
              style={{ color: 'var(--ink-2)' }}
            >
              No thanks, keep playing
            </button>
          </form>
        )}

        {step === 'matched' && (
          <div className="flex flex-col gap-2.5 text-center py-2">
            <div className="pop-in text-4xl">🎉</div>
            <h3 className="text-lg font-semibold" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
              You're on the list!
            </h3>
            <p className="text-sm" style={{ color: 'var(--ink-2)' }}>
              We'll connect you with training programs near {zip}. Keep sharpening your eye in the meantime.
            </p>
            <button
              type="button"
              onClick={onDone}
              className="rounded-xl py-3 text-sm font-bold mt-1"
              style={{ background: 'var(--yellow)', color: '#090b0e' }}
            >
              Keep playing
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
