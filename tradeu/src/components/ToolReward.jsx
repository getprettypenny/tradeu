import { TOOLS } from '../lib/toolbox'

// The "new tool" line inside a room-cleared message.
export default function ToolReward({ reward }) {
  return (
    <span className="pop-in mt-2 flex items-center gap-2 font-semibold" style={{ color: 'var(--yellow-bright)' }}>
      <span className="text-2xl">{reward.tool.emoji}</span>
      <span>
        New tool: {reward.tool.name}
        <span className="font-normal" style={{ color: 'var(--ink-2)' }}>
          {' '}
          · {reward.count}/{TOOLS.length} in your toolbox
        </span>
      </span>
    </span>
  )
}
