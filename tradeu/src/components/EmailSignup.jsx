import { useState } from 'react'
import { captureLead } from '../lib/leads'
import { getUtmParams } from '../lib/utm'
import { isSyncAvailable, subscribeDaily } from '../lib/supabase'
import { trackCustom } from '../lib/pixel'

// The "get the next one by email" ask, shared by /daily and /learn.
// One flag for both: someone on the email list is never asked again.
const SUBSCRIBED_KEY = 'tradeu:daily-subscribed'

export function loadSubscribed() {
  try {
    return localStorage.getItem(SUBSCRIBED_KEY) === 'true'
  } catch {
    return false
  }
}

function saveSubscribed() {
  try {
    localStorage.setItem(SUBSCRIBED_KEY, 'true')
  } catch {
    // storage blocked: they'll just see the ask again next visit
  }
}

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

// `lead` goes to Formspree (must include `source`); `list` is the
// Supabase row's source ('daily' or 'path') and `pathStart` the day a
// path player started, so the email knows which day to send.
// `event` / `eventParams` name the Pixel event fired on success.
export default function EmailSignup({ heading, body, button, lead, list, pathStart, event, eventParams, onSubscribed }) {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle') // idle | submitting | error

  async function handleSubmit(e) {
    e.preventDefault()
    if (!isValidEmail(email)) return
    setStatus('submitting')
    try {
      // The Formspree copy is the one that must succeed; the Supabase
      // list is what the morning email reads, so try it too, but a
      // hiccup there shouldn't lose the signup (it's in Formspree).
      await captureLead({ email, trade: 'electrical', ...lead })
      if (isSyncAvailable()) {
        await subscribeDaily({ email, source: list, utm: getUtmParams(), pathStart }).catch(() => {})
      }
      saveSubscribed()
      trackCustom(event, eventParams)
      onSubscribed()
    } catch {
      setStatus('error')
    }
  }

  const off = status === 'submitting'
  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl p-4 flex flex-col gap-3"
      style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
    >
      <div>
        <p className="text-base font-bold">{heading}</p>
        <p className="text-sm mt-1" style={{ color: 'var(--ink-2)' }}>
          {body}
        </p>
      </div>
      <input
        type="email"
        inputMode="email"
        autoComplete="email"
        required
        placeholder="you@email.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="rounded-xl px-4 py-3 text-base"
        style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--ink)' }}
      />
      <button
        type="submit"
        disabled={off}
        className="rounded-xl py-3 text-sm font-bold"
        style={{ background: 'var(--yellow)', color: '#090b0e', opacity: off ? 0.6 : 1 }}
      >
        {off ? 'Sending…' : button}
      </button>
      {status === 'error' && (
        <p className="text-xs" style={{ color: 'var(--red)' }}>
          Something went wrong. Mind trying again?
        </p>
      )}
      <p className="text-[11px] leading-snug" style={{ color: 'var(--ink-3)' }}>
        One email a day plus a sign-in link to save your progress. Unsubscribe anytime.{' '}
        <a href="/privacy" target="_blank" rel="noopener" className="underline">
          Privacy policy
        </a>
      </p>
    </form>
  )
}
