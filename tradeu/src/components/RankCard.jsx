import { rankFor } from '../lib/ranks'

// The player's place on the career ladder, with a bar to the next rank.
// `promotedTo` (a rank) swaps the label line for a promotion callout.
export default function RankCard({ xp, promotedTo, className = 'mx-5 mb-4' }) {
  const { rank, next, toNext, progress } = rankFor(xp)
  return (
    <div
      className={`${className} rounded-2xl p-4`}
      style={{ background: 'var(--surface)', border: `1px solid ${promotedTo ? 'var(--yellow)' : 'var(--border)'}` }}
    >
      <div className="flex items-center justify-between mb-2">
        <span className={`text-sm font-bold ${promotedTo ? 'pop-in' : ''}`}>
          {promotedTo ? `⬆️ Promoted: ${promotedTo.title}!` : `🎓 ${rank.title}`}
        </span>
        <span className="text-xs font-semibold" style={{ color: 'var(--ink-2)' }}>
          {xp} XP
        </span>
      </div>
      <div className="h-2 rounded-full overflow-hidden" style={{ background: 'var(--surface-2)' }}>
        <div
          className="h-full rounded-full transition-all duration-700"
          style={{ width: `${Math.round(progress * 100)}%`, background: 'var(--yellow)' }}
        />
      </div>
      <p className="text-[11px] mt-2" style={{ color: 'var(--ink-3)' }}>
        {next ? `${toNext} XP to ${next.title}` : 'Top of the ladder. Nice work, Master.'}
      </p>
    </div>
  )
}
