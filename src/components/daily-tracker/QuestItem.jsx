import { memo, useCallback } from 'react'
import RSIcon from '../shared/RSIcon'

export default memo(function QuestItem({ habit, completed, onToggle }) {
  const handleClick = useCallback(() => onToggle(habit.id), [onToggle, habit.id])
  return (
    <div
      onClick={handleClick}
      className={`rs-quest ${completed ? 'rs-quest-done' : ''}`}
    >
      <div className={completed ? 'rs-stone-check rs-stone-check-done' : 'rs-stone-check'}>
        {completed && <RSIcon name="check" size={10} className="text-rs-gold-bright" />}
      </div>

      <span className={`flex-1 text-[13px] ${
        completed
          ? 'rs-quest-name-complete line-through decoration-rs-stone/40'
          : 'rs-quest-name-active'
      }`}>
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
        {habit.keystone && <RSIcon name="star" size={14} className="text-rs-gold-bright" />}
        <span className="font-['Press_Start_2P'] text-[8px] text-rs-text-dim">{habit.xp}xp</span>
      </div>
    </div>
  )
})
