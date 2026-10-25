import { useRef, useState } from 'react'
import { captureLead } from '../lib/leads'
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
// The pitch is the trade-program match, because that's what a lead is
// worth to a school: email plus ZIP, nothing else. The earlier "Don't
// lose your bolts" account pitch converted 1 of 15 players who saw it.
export default function CaptureSheet({ visible, onSubmitted, onSkip, score, introVariant, persona, onPersona, tools = [] }) {
  const [email, setEmail] = useState('')
  const [zip, setZip] = useState('')
  const [status, setStatus] = useState('idle') // idle | submitting | error
  const [dragY, setDragY] = useState(0)
  const dragging = useRef(false)

  const valid = isValidEmail(email) && /^\d{5}$/.test(zip)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!valid) return
    setStatus('submitting')
    try {
      await captureLead({
        email,
        zip,
        trade: 'electrical',
        score: score ? `${score.correct}/${score.total}` : '',
        source: 'program-match',
        intro: introVariant ?? '',
        persona: persona ?? '',
      })
      onSubmitted()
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

        {onSkip && (
          <button
            type="button"
            onClick={onSkip}
            className="absolute right-5 top-4 text-xs font-semibold"
            style={{ color: 'var(--ink-2)' }}
          >
            Keep playing
          </button>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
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
            You might be a natural. Get matched with electrician training programs near you. It's free.
          </p>
          {onPersona && (
            <div className="mb-1">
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
          <input
            required
            placeholder="ZIP code"
            autoComplete="postal-code"
            maxLength={5}
            inputMode="numeric"
            value={zip}
            onChange={(e) => setZip(e.target.value.replace(/\D/g, ''))}
            className="rounded-xl px-3.5 py-2.5 text-sm outline-none"
            style={inputStyle}
          />
          <button
            type="submit"
            disabled={!valid || status === 'submitting'}
            className="rounded-xl py-3 text-sm font-bold mt-1"
            style={{
              background: 'var(--yellow)',
              color: '#090b0e',
              opacity: !valid || status === 'submitting' ? 0.6 : 1,
            }}
          >
            {status === 'submitting' ? 'Sending…' : 'Match me with programs'}
          </button>
          {status === 'error' && (
            <p className="text-xs" style={{ color: 'var(--red)' }}>
              Something went wrong. Mind trying again?
            </p>
          )}
          <p className="text-[11px] leading-snug" style={{ color: 'var(--ink-3)' }}>
            By tapping, you agree we can share your email and ZIP with training programs near you.
            {ACCOUNTS_ON && ' We’ll also email you a link that saves your game progress.'}{' '}
            <a href="/privacy" target="_blank" rel="noopener" className="underline">
              Privacy policy
            </a>
          </p>
        </form>
      </div>
    </div>
  )
}
