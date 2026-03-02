import { useState, useCallback } from 'react'
import { groupByPack } from '../utils/templates'
import { PACKS, PACK_ORDER } from '../data/packs'
import QuestItem from './QuestItem'

export default function QuestLog({ todayHabits, log, onToggle, packOrder, laggingPacks }) {
  const [collapsed, setCollapsed] = useState({})
  const handleToggle = useCallback((habitId) => onToggle(habitId), [onToggle])
  const grouped = groupByPack(todayHabits)
  const order = packOrder || PACK_ORDER
  const lagging = laggingPacks || []

  const visiblePacks = order.filter(p => grouped[p])

  if (visiblePacks.length === 0) {
    return (
      <div className="text-center text-xs text-rs-text-dim py-8">
        No active quests for today's template.
      </div>
    )
  }

  return (
    <div className="overflow-y-auto" style={{ maxHeight: 'calc(100vh - 200px)' }}>
      {visiblePacks.map(packKey => {
        const pack = PACKS[packKey]
        const habits = grouped[packKey]
        const done = habits.filter(h => log.completed.includes(h.id)).length
        const allDone = done === habits.length
        const isCollapsed = collapsed[packKey]
        const isFocus = lagging.includes(packKey)

        return (
          <div key={packKey}>
            <div
              role="button"
              tabIndex={0}
              onClick={() => setCollapsed(prev => ({ ...prev, [packKey]: !prev[packKey] }))}
              onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setCollapsed(prev => ({ ...prev, [packKey]: !prev[packKey] })) } }}
              className={`rs-category ${allDone ? 'rs-category-complete' : ''}`}
              aria-expanded={!isCollapsed}
            >
              <span className="text-base">{pack.emoji}</span>
              <span className={`text-sm font-semibold flex-1 ${allDone ? 'rs-gold' : 'text-rs-parchment-dark'}`}>
                {pack.name}
              </span>
              {isFocus && !allDone && <span className="rs-focus-badge">FOCUS</span>}
              <span className={`font-['Press_Start_2P'] text-[9px] ${allDone ? 'rs-gold' : 'text-rs-text-dim'}`}>
                {done}/{habits.length}
              </span>
              {allDone && <span className="rs-gold-bright">&#10003;</span>}
              <span className={`text-rs-text-dim text-xs transition-transform duration-200 ${isCollapsed ? '-rotate-90' : ''}`}>
                &#9660;
              </span>
            </div>
            {!isCollapsed && habits.map(habit => (
              <QuestItem
                key={habit.id}
                habit={habit}
                completed={log.completed.includes(habit.id)}
                onToggle={handleToggle}
              />
            ))}
          </div>
        )
      })}
    </div>
  )
}
