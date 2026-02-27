import { useState, useCallback } from 'react'
import { groupByPack } from '../../utils/templates'
import { PACKS, PACK_ORDER } from '../../data/packs'
import RSIcon from '../shared/RSIcon'
import QuestItem from './QuestItem'

export default function QuestLog({ todayHabits, log, onToggle, packOrder, laggingPacks }) {
  const [collapsed, setCollapsed] = useState({})
  const handleToggle = useCallback((habitId) => onToggle(habitId), [onToggle])
  const grouped = groupByPack(todayHabits)
  const order = packOrder || PACK_ORDER
  const lagging = laggingPacks || []

  return (
    <div className="overflow-y-auto" style={{ maxHeight: 'calc(100vh - 140px)' }}>
      {order.filter(p => grouped[p]).map(packKey => {
        const pack = PACKS[packKey]
        const habits = grouped[packKey]
        const done = habits.filter(h => log.completed.includes(h.id)).length
        const allDone = done === habits.length
        const isCollapsed = collapsed[packKey]
        const isFocus = lagging.includes(packKey)

        return (
          <div key={packKey}>
            <div
              onClick={() => setCollapsed(prev => ({ ...prev, [packKey]: !prev[packKey] }))}
              className={`rs-category ${allDone ? 'rs-category-complete' : ''}`}
            >
              <RSIcon
                name={pack.icon}
                size={16}
                style={{ color: `var(--color-${pack.color})` }}
              />
              <span className={`text-sm font-semibold flex-1 ${allDone ? 'rs-gold' : 'text-rs-parchment-dark'}`}>
                {pack.name}
              </span>
              {isFocus && !allDone && <span className="rs-focus-badge">FOCUS</span>}
              <span className={`font-['Press_Start_2P'] text-[9px] ${allDone ? 'rs-gold' : 'text-rs-text-dim'}`}>
                {done}/{habits.length}
              </span>
              {allDone && <RSIcon name="check" size={14} className="text-rs-gold-bright" />}
              <RSIcon
                name="chevron-down"
                size={12}
                className={`text-rs-text-dim transition-transform duration-200 ${isCollapsed ? '-rotate-90' : ''}`}
              />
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
