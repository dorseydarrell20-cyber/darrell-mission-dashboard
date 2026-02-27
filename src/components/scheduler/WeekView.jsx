import { useMemo } from 'react'
import { getWeekDates, toDateStr, dayName } from '../../utils/dates'
import { BLOCK_TYPE_COLORS } from '../../data/timeBlocks'

export default function WeekView({ timeBlocks, tasks, onSelectDay }) {
  const today = toDateStr()
  const weekDates = useMemo(() => getWeekDates(today), [today])

  // Group tasks by date
  const tasksByDate = useMemo(() => {
    const map = {}
    for (const d of weekDates) {
      map[d] = tasks.filter(t => t.scheduledDate === d)
    }
    return map
  }, [weekDates, tasks])

  return (
    <div className="space-y-3">
      <div className="font-['MedievalSharp'] text-lg rs-gold">
        Week Overview
      </div>

      <div className="grid grid-cols-7 gap-1">
        {weekDates.map(date => {
          const dayTasks = tasksByDate[date] || []
          const doneCount = dayTasks.filter(t => t.status === 'done').length
          const totalCount = dayTasks.length
          const isToday = date === today
          const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0

          return (
            <button
              key={date}
              onClick={() => onSelectDay(date)}
              className={`flex flex-col items-center rounded border transition-all p-1.5 ${
                isToday
                  ? 'border-rs-gold/60 bg-rs-panel-light shadow-[0_0_8px_rgba(200,169,78,0.15)]'
                  : 'border-rs-border/30 bg-rs-panel/50 hover:bg-rs-panel-light/50'
              }`}
            >
              {/* Day name */}
              <span className={`text-[9px] font-bold uppercase tracking-wider ${
                isToday ? 'text-rs-gold' : 'text-rs-text-dim'
              }`}>
                {dayName(date)}
              </span>

              {/* Date number */}
              <span className={`text-sm font-bold ${
                isToday ? 'text-rs-parchment' : 'text-rs-text'
              }`}>
                {date.split('-')[2]}
              </span>

              {/* Mini block indicators */}
              <div className="flex gap-0.5 mt-1 flex-wrap justify-center">
                {timeBlocks.slice(0, 4).map((block, i) => {
                  const colors = BLOCK_TYPE_COLORS[block.blockType] || BLOCK_TYPE_COLORS.flex
                  const blockTaskCount = dayTasks.filter(t => t.timeBlockId === block.id).length
                  return (
                    <div
                      key={i}
                      className={`w-1.5 h-1.5 rounded-sm ${blockTaskCount > 0 ? colors.bg : 'bg-rs-bg/50'}`}
                      style={{ border: `1px solid ${blockTaskCount > 0 ? undefined : 'rgba(107,86,38,0.2)'}` }}
                    />
                  )
                })}
              </div>

              {/* Task count / completion */}
              {totalCount > 0 ? (
                <div className="mt-1">
                  <span className={`text-[8px] font-['Press_Start_2P'] ${
                    pct === 100 ? 'text-rs-gold-bright' : pct > 0 ? 'text-green-400/70' : 'text-rs-text-dim'
                  }`}>
                    {doneCount}/{totalCount}
                  </span>
                </div>
              ) : (
                <div className="mt-1">
                  <span className="text-[8px] text-rs-text-dim/40">--</span>
                </div>
              )}
            </button>
          )
        })}
      </div>

      {/* Mini timeline per day */}
      <div className="space-y-2">
        {weekDates.map(date => {
          const dayTasks = tasksByDate[date] || []
          if (dayTasks.length === 0) return null
          const isToday = date === today

          return (
            <button
              key={date}
              onClick={() => onSelectDay(date)}
              className={`w-full text-left rounded border p-2 transition-all ${
                isToday
                  ? 'border-rs-gold/40 bg-rs-panel-light/50'
                  : 'border-rs-border/20 bg-rs-panel/30 hover:bg-rs-panel-light/30'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className={`text-[10px] font-bold ${isToday ? 'rs-gold' : 'text-rs-text'}`}>
                  {dayName(date)} {date.split('-')[2]}
                </span>
                <span className="text-[9px] text-rs-text-dim">
                  {dayTasks.filter(t => t.status === 'done').length}/{dayTasks.length} done
                </span>
              </div>
              <div className="flex gap-1 flex-wrap">
                {dayTasks.slice(0, 5).map(task => {
                  const isDone = task.status === 'done'
                  return (
                    <span
                      key={task.id}
                      className={`text-[8px] px-1.5 py-0.5 rounded border ${
                        isDone
                          ? 'border-rs-gold/30 bg-rs-gold/10 text-rs-gold line-through'
                          : 'border-rs-border/30 bg-rs-bg/30 text-rs-text-dim'
                      }`}
                    >
                      {task.title.length > 15 ? task.title.slice(0, 15) + '...' : task.title}
                    </span>
                  )
                })}
                {dayTasks.length > 5 && (
                  <span className="text-[8px] text-rs-text-dim">+{dayTasks.length - 5} more</span>
                )}
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
