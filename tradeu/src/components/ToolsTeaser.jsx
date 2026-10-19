import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { trackCustom } from '../lib/pixel'

// Demand test for a tools/kit page: counts who sees this card and who
// taps through. No affiliate links anywhere yet -- only the clicks matter.
export default function ToolsTeaser() {
  useEffect(() => {
    trackCustom('ToolsLinkShown')
  }, [])

  return (
    <Link
      to="/tools"
      onClick={() => trackCustom('ToolsLinkClick')}
      className="mx-5 mb-4 block rounded-2xl p-4"
      style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}
    >
      <p className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>
        🧰 See the tools electricians actually use →
      </p>
      <p className="text-xs mt-1" style={{ color: 'var(--ink-2)' }}>
        The starter kit, and what each tool is for.
      </p>
    </Link>
  )
}
