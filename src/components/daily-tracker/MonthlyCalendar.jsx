import { getMonthDates, formatMonthYear, getDayOfWeek } from '../../utils/dates'
import { isDayComplete } from '../../utils/scoring'

export default function MonthlyCalendar({ dayLogs, today }) {
  const monthDates = getMonthDates(today)
  const firstDow = getDayOfWeek(monthDates[0])
  const offset = firstDow === 0 ? 6 : firstDow - 1
  const completeDays = monthDates.filter(d => dayLogs[d] && isDayComplete(dayLogs[d])).length

  function getCellClass(dateStr) {
    const log = dayLogs[dateStr]
    if (!log) return 'bg-rs-bg/30 text-rs-text-dim/40'
    const pct = log.xpPossible > 0 ? log.xpEarned / log.xpPossible : 0
    if (pct >= 0.7) return 'rs-cal-complete'
    if (pct > 0) return 'rs-cal-partial'
    return 'bg-rs-bg/30 text-rs-text-dim/40'
  }

  return (
    <div>
      <div className="flex justify-between mb-2">
        <span className="text-[10px] text-rs-text-dim uppercase tracking-widest">{formatMonthYear(today)}</span>
        <span className="font-['Press_Start_2P'] text-[9px] rs-gold">{completeDays}/{monthDates.length}</span>
      </div>
      <div className="grid grid-cols-7 gap-[3px]">
        {['M','T','W','T','F','S','S'].map((d, i) => (
          <div key={i} className="text-[8px] text-rs-text-dim text-center py-0.5 font-bold">{d}</div>
        ))}
        {Array.from({ length: offset }).map((_, i) => <div key={`e${i}`} />)}
        {monthDates.map(dateStr => {
          const isToday = dateStr === today
          const day = parseInt(dateStr.split('-')[2])
          return (
            <div
              key={dateStr}
              className={`rs-cal-day ${getCellClass(dateStr)} ${isToday ? 'rs-cal-today' : ''} ${dateStr > today ? 'opacity-25' : ''}`}
              title={dateStr}
            >
              {day}
            </div>
          )
        })}
      </div>
    </div>
  )
}
