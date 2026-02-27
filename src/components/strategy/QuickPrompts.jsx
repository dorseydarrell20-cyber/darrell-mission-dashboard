import RSIcon from '../shared/RSIcon'

const PROMPTS = [
  { label: 'Where should I focus?', type: 'rebalancing', icon: 'target' },
  { label: 'Am I burning out?', type: 'schedule', icon: 'flame' },
  { label: 'When will I reach my goal?', type: 'goal_timeline', icon: 'chart' },
  { label: 'Ask anything...', type: 'custom', icon: 'message' },
]

export default function QuickPrompts({ onSelect, onFocusInput }) {
  return (
    <div className="flex flex-col items-center gap-2 py-6">
      <div className="text-xs text-rs-text-dim mb-2">Quick start</div>
      <div className="grid grid-cols-2 gap-2 w-full max-w-xs">
        {PROMPTS.map(p => (
          <button
            key={p.type}
            onClick={() => {
              if (p.type === 'custom') {
                onFocusInput?.()
              } else {
                onSelect(p.label, p.type)
              }
            }}
            className="rs-btn text-[10px] py-2 px-3 flex items-center gap-1.5 cursor-pointer"
          >
            <RSIcon name={p.icon} size={12} />
            <span>{p.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
