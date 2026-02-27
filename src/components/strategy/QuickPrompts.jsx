const PROMPTS = [
  { label: 'Where should I focus?', type: 'rebalancing', icon: '\u{1F3AF}' },
  { label: 'Am I burning out?', type: 'schedule', icon: '\u{1F525}' },
  { label: 'When will I reach my goal?', type: 'goal_timeline', icon: '\u{1F4C8}' },
  { label: 'Ask anything...', type: 'custom', icon: '\u{1F4AC}' },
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
            className="rs-btn text-[10px] py-2 px-3 flex items-center gap-1.5"
          >
            <span>{p.icon}</span>
            <span>{p.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
