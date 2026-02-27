import { getWeekDates, dayName } from '../../utils/dates'
import { isDayComplete } from '../../utils/scoring'
import RSIcon from '../shared/RSIcon'

export default function WeeklyTracker({ dayLogs, today }) {
  const weekDates = getWeekDates(today)
  const workdays = weekDates.slice(0, 5)
  const completeDays = workdays.filter(d => dayLogs[d] && isDayComplete(dayLogs[d])).length

  return (
    <div>
      <div className="flex justify-between mb-2">
        <span className="text-[10px] text-rs-text-dim uppercase tracking-widest">This Week</span>
        <span className="font-['Press_Start_2P'] text-[9px] rs-gold">{completeDays}/5</span>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {weekDates.map(dateStr => {
          const log = dayLogs[dateStr]
          const complete = log && isDayComplete(log)
          const isToday = dateStr === today
          const hasPassed = dateStr < today

          return (
            <div key={dateStr} className="text-center">
              <div className="text-[8px] text-rs-text-dim mb-1">{dayName(dateStr)}</div>
              <div className={`w-8 h-8 mx-auto rounded-[2px] flex items-center justify-center border transition-all ${
                complete
                  ? 'border-rs-gold bg-rs-gold/20 shadow-[0_0_8px_rgba(200,169,78,0.3)]'
                  : isToday
                    ? 'border-rs-gold bg-rs-bg'
                    : hasPassed && log
                      ? 'border-rs-red bg-rs-red/10'
                      : 'border-rs-border/30 bg-rs-bg/50'
              }`}>
                {complete ? (
                  <RSIcon name="check" size={14} className="text-rs-gold-bright" />
                ) : isToday ? (
                  <span className="w-2 h-2 rounded-full bg-rs-gold" />
                ) : (
                  <span className="w-1 h-1 rounded-full bg-rs-border/30" />
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
