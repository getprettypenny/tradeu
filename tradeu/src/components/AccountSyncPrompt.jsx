import { useState } from 'react'
import { isSyncAvailable, sendMagicLink } from '../lib/supabase'

export default function AccountSyncPrompt({ triggerLabel, title = 'Save your ticket progress' }) {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle')
  const [showForm, setShowForm] = useState(!triggerLabel)

  if (!isSyncAvailable()) return null

  if (!showForm) {
    return (
      <button
        type="button"
        onClick={() => setShowForm(true)}
        className="text-xs font-semibold underline underline-offset-4"
        style={{ color: 'var(--yellow)' }}
      >
        {triggerLabel}
      </button>
    )
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!email.trim()) return
    setStatus('sending')
    try {
      await sendMagicLink(email.trim())
      setStatus('sent')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'sent') {
    return (
      <p className="mt-3 text-xs text-center" style={{ color: 'var(--yellow-bright)' }}>
        Check your email to save this ticket and your bolt streak.
      </p>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 rounded-xl p-3" style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
      <p className="text-xs font-semibold mb-2" style={{ color: 'var(--ink)' }}>
        {title}
      </p>
      <div className="flex gap-2">
        <input
          required
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@email.com"
          className="min-w-0 flex-1 rounded-lg px-3 py-2 text-xs outline-none"
          style={{ background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--ink)' }}
        />
        <button
          type="submit"
          disabled={status === 'sending'}
          className="rounded-lg px-3 py-2 text-xs font-bold"
          style={{ background: 'var(--yellow)', color: '#090b0e', opacity: status === 'sending' ? 0.6 : 1 }}
        >
          {status === 'sending' ? 'Sending' : 'Save'}
        </button>
      </div>
      {status === 'error' && <p className="mt-2 text-xs" style={{ color: 'var(--red)' }}>Could not send the link. Try again.</p>}
    </form>
  )
}
