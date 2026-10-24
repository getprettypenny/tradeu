import { useEffect, useState } from 'react'

const PERSONAS = [
  {
    id: 'diy',
    emoji: '🔨',
    label: 'I fix things around my house',
    reply: "Nice. You'll learn what's safe to fix yourself, and when to call a pro.",
  },
  {
    id: 'hobby',
    emoji: '🔌',
    label: "I'm into electrical as a hobby",
    reply: "Love it. Every mistake comes with the reason behind the rule.",
  },
  {
    id: 'student',
    emoji: '📚',
    label: "I'm studying to be an electrician",
    reply: 'Perfect. Every violation comes with its NEC section, like the exam.',
  },
]

const PITCH = {
  modern: "Before the inspector shows up, walk the job and find the mistakes. Tap anything that looks off.",
  'old-house': "First stop: a 1950s house with no ground wires. Figure out what can stay and what has to go.",
}

const REPLY_MS = 1600

// The first thing a new player sees on /play: a quick "you got the job"
// welcome over a dimmed preview of Room 1. Picking who you are is the
// start button, and it tells us who the game is reaching. After a pick
// it shows a one-line reply, then hands off to the game on its own.
export default function JobWelcome({ variant, Scene, onShown, onPick }) {
  const [picked, setPicked] = useState(null)

  useEffect(() => {
    onShown?.()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!picked) return
    const id = setTimeout(() => onPick(picked.id), picked.id === 'skip' ? 0 : REPLY_MS)
    return () => clearTimeout(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [picked])

  return (
    <div className="relative flex-1 flex flex-col">
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="px-4 pt-24 opacity-30 blur-[2px]">
          <Scene onTap={() => {}} />
        </div>
      </div>

      <div className="relative flex-1 flex flex-col justify-center px-5 py-8">
        <div className="rounded-2xl p-5" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
          <p className="text-[11px] font-bold uppercase tracking-wide mb-2" style={{ color: 'var(--yellow-bright)' }}>
            ⚡ Day 1 on the job
          </p>
          <h1 className="text-2xl font-semibold mb-2 leading-tight" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
            You just landed your first electrical job!
          </h1>
          <p className="text-sm mb-5" style={{ color: 'var(--ink-2)' }}>
            {PITCH[variant] ?? PITCH.modern}
          </p>

          {picked && picked.id !== 'skip' ? (
            <div className="rounded-xl p-4 text-center" style={{ background: 'var(--yellow)', color: '#090b0e' }}>
              <p className="text-2xl mb-1">{picked.emoji}</p>
              <p className="text-sm font-semibold">{picked.reply}</p>
            </div>
          ) : (
            <>
              <p className="text-sm font-semibold mb-2">What brings you here?</p>
              <div className="flex flex-col gap-2">
                {PERSONAS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPicked(p)}
                    className="w-full rounded-xl px-4 py-3 text-left text-sm font-semibold flex items-center gap-3 active:scale-[0.98] transition-transform"
                    style={{ background: 'var(--surface-2)', border: '2px solid var(--border)', color: 'var(--ink)' }}
                  >
                    <span className="text-xl">{p.emoji}</span>
                    {p.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setPicked({ id: 'skip' })}
                className="w-full mt-3 py-2 text-xs font-semibold"
                style={{ color: 'var(--ink-3)' }}
              >
                Just let me play
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
