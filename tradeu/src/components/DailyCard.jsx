import { useState } from 'react'

function untilMidnight() {
  const now = new Date()
  const midnight = new Date(now)
  midnight.setHours(24, 0, 0, 0)
  const mins = Math.max(1, Math.round((midnight - now) / 60000))
  return mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`
}

// Wordle-style result: one bolt per violation found on your own, a gray
// square for each one "Show me" gave away.
export function shareText({ number, title, result, streakDays }) {
  const squares = '⚡'.repeat(result.correct) + '⬜'.repeat(result.total - result.correct)
  return [
    `TradeUni ${title ?? `Daily Inspection #${number}`}`,
    `${squares} ${result.correct}/${result.total}`,
    streakDays > 0 ? `🔥 ${streakDays}-day streak` : null,
    'https://tradeuni.app/daily?utm_source=share&utm_medium=daily',
  ]
    .filter(Boolean)
    .join('\n')
}

// Top of the home screen: the streak, this week at a glance, and
// today's room. Once today's room is done it turns into the result
// with a share button and a countdown to tomorrow's.
export default function DailyCard({ daily, result, streak, onStart, onShare }) {
  const [shareState, setShareState] = useState('idle') // idle | copied
  const roomNames = daily.questions.map((q) => q.jobLabel.replace(/^Job:\s*/, '')).join(' + ')
  const violations = daily.questions.flatMap((q) => q.hotspots).filter((h) => h.isViolation).length

  async function handleShare() {
    const text = shareText({ number: daily.number, title: daily.title, result, streakDays: streak.days })
    try {
      if (navigator.share) {
        await navigator.share({ text })
        onShare('native')
        return
      }
      await navigator.clipboard.writeText(text)
      setShareState('copied')
      onShare('clipboard')
    } catch {
      // share sheet dismissed, or clipboard blocked: nothing to do
    }
  }

  return (
    <div className="mx-5 mb-4 rounded-2xl p-4" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-bold" style={{ color: streak.days > 0 ? 'var(--yellow-bright)' : 'var(--ink-2)' }}>
          {streak.days > 0 ? `🔥 ${streak.days}-day streak` : '🔥 Start a streak today'}
        </span>
        <span className="text-xs font-semibold" style={{ color: 'var(--ink-2)' }}>
          🧊 {streak.freezes} streak {streak.freezes === 1 ? 'freeze' : 'freezes'}
        </span>
      </div>

      <div className="flex justify-between mb-4">
        {streak.week.map((day) => (
          <div key={day.key} className="flex flex-col items-center gap-1">
            <span className="text-[10px] font-semibold" style={{ color: day.isToday ? 'var(--ink)' : 'var(--ink-3)' }}>
              {day.label}
            </span>
            <span
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs"
              style={{
                background: day.played ? 'var(--yellow)' : 'var(--surface-2)',
                border: day.isToday ? '2px solid var(--ink)' : '1px solid var(--border)',
                color: '#090b0e',
                fontWeight: 700,
              }}
            >
              {day.played ? '✓' : ''}
            </span>
          </div>
        ))}
      </div>

      <p className="text-[11px] font-bold uppercase tracking-wide" style={{ color: 'var(--ink-3)' }}>
        {daily.inspectionDay ? '⭐ ' : ''}
        {daily.title}
      </p>
      <h2 className="text-lg font-semibold mb-1" style={{ fontFamily: "'Space Grotesk', sans-serif" }}>
        {roomNames}
      </h2>

      {result ? (
        <>
          <p className="text-sm mb-3" style={{ color: 'var(--ink-2)' }}>
            ✅ Done: {result.correct}/{result.total} found on your own. New room in {untilMidnight()}.
          </p>
          <button
            type="button"
            onClick={handleShare}
            className="w-full rounded-xl py-3 text-sm font-bold"
            style={{ background: 'transparent', color: 'var(--ink)', border: '2px solid var(--ink)' }}
          >
            {shareState === 'copied' ? 'Copied! Paste it anywhere' : 'Share my result'}
          </button>
        </>
      ) : (
        <>
          <p className="text-sm mb-3" style={{ color: 'var(--ink-2)' }}>
            {daily.inspectionDay
              ? `Saturday Inspection Day: 2 rooms, ${violations} violations, double XP.`
              : `${violations} hidden ${violations === 1 ? 'violation' : 'violations'}. A new room every day.`}
          </p>
          <button
            type="button"
            onClick={onStart}
            className="w-full rounded-xl py-3 text-sm font-bold"
            style={{ background: 'var(--yellow)', color: '#090b0e' }}
          >
            {streak.playedToday ? "Play today's inspection" : "Start today's inspection"}
          </button>
        </>
      )}
    </div>
  )
}
