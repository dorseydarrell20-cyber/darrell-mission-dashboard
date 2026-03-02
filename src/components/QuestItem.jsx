import { memo, useCallback } from 'react'

export default memo(function QuestItem({ habit, completed, onToggle }) {
  const handleClick = useCallback(() => onToggle(habit.id), [onToggle, habit.id])
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); handleClick() } }}
      className={`rs-quest ${completed ? 'rs-quest-done' : ''}`}
    >
      <div className="rs-quest-check">
        {completed && (
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#ffd700" strokeWidth="4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        )}
      </div>

      <span className={`flex-1 text-[13px] truncate ${
        completed
          ? 'text-rs-gold line-through decoration-rs-border'
          : 'text-rs-parchment-dark'
      }`} title={habit.name}>
        {habit.name}
      </span>

      <div className="flex items-center gap-2 flex-shrink-0">
        {habit.source === 'notion' && (
          <span className="text-[8px] px-1.5 py-0.5 bg-blue-900/40 text-blue-300 font-bold border border-blue-700/40 rounded-sm">
            Notion
          </span>
        )}
        {habit.mvd && (
          <span className="text-[9px] px-1.5 py-0.5 bg-rs-red/30 text-red-400 font-bold border border-rs-red/40 rounded-sm">
            MVD
          </span>
        )}
        {habit.keystone && <span className="rs-gold-bright text-sm" aria-label="Keystone habit">&#9733;</span>}
        <span className="font-['Press_Start_2P'] text-[8px] text-rs-text-dim">{habit.xp}xp</span>
      </div>
    </div>
  )
})
