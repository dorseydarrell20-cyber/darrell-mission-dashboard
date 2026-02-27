import { useMemo } from 'react'
import { Panel } from '../shared/Panel'
import RSIcon from '../shared/RSIcon'
import { useScheduler } from '../../hooks/useScheduler'
import { useTimeBlocks } from '../../hooks/useTimeBlocks'
import { BLOCK_TYPE_COLORS } from '../../data/timeBlocks'
import { PACKS } from '../../data/packs'
import { Link } from 'react-router-dom'

function formatTime(time) {
  if (!time) return ''
  const [h, m] = time.split(':').map(Number)
  const ampm = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 || 12
  return `${hour}:${String(m).padStart(2, '0')} ${ampm}`
}

export default function SchedulePreview() {
  const { todayTasks } = useScheduler()
  const { timeBlocks } = useTimeBlocks()

  const upcoming = useMemo(() => {
    const pending = todayTasks.filter(t => t.status !== 'done')
    return pending.slice(0, 4).map(task => {
      const block = timeBlocks.find(b => b.id === task.timeBlockId)
      return { ...task, block }
    })
  }, [todayTasks, timeBlocks])

  const doneCount = todayTasks.filter(t => t.status === 'done').length
  const totalCount = todayTasks.length

  return (
    <Panel title="Today's Schedule" icon="calendar">
      {totalCount === 0 ? (
        <div className="text-center py-3 text-rs-text-dim text-xs">
          <RSIcon name="calendar" size={24} className="mx-auto mb-1 text-rs-text-dim" />
          <div>No tasks scheduled for today</div>
          <Link to="/scheduler" className="text-[9px] mt-1 rs-gold hover:text-rs-gold-bright inline-block">
            Open Scheduler to add tasks
          </Link>
        </div>
      ) : (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[10px]">
            <span className="text-rs-text-dim">
              {doneCount}/{totalCount} complete
            </span>
            {upcoming.length > 0 && (
              <span className="text-rs-text-dim">Next up:</span>
            )}
          </div>

          <div className="space-y-1">
            {upcoming.map(task => {
              const colors = task.block
                ? (BLOCK_TYPE_COLORS[task.block.blockType] || BLOCK_TYPE_COLORS.flex)
                : BLOCK_TYPE_COLORS.flex
              const pack = task.categoryId ? PACKS[task.categoryId] : null

              return (
                <div
                  key={task.id}
                  className={`flex items-center gap-2 px-2 py-1.5 rounded-sm border-l-2 ${colors.border} ${colors.bg}`}
                >
                  {task.block && (
                    <span className="text-[8px] font-['Press_Start_2P'] text-rs-text-dim shrink-0 w-14">
                      {formatTime(task.block.startTime)}
                    </span>
                  )}
                  {pack && (
                    <span
                      className="shrink-0 w-2 h-2 rounded-full"
                      style={{ backgroundColor: `var(--color-${pack.color})` }}
                    />
                  )}
                  <span className="text-xs text-rs-parchment truncate flex-1">{task.title}</span>
                  <span className="text-[9px] text-rs-text-dim shrink-0">{task.estimatedMinutes}m</span>
                </div>
              )
            })}
          </div>

          <Link
            to="/scheduler"
            className="block text-center text-[10px] rs-gold hover:text-rs-gold-bright pt-1 flex items-center justify-center gap-1"
          >
            View full schedule <RSIcon name="chevron-right" size={10} />
          </Link>
        </div>
      )}
    </Panel>
  )
}
