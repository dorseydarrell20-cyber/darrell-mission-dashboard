import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { BLOCK_TYPE_COLORS } from '../../data/timeBlocks'
import TaskItem from './TaskItem'

function formatTime(time) {
  const [h, m] = time.split(':').map(Number)
  const ampm = h >= 12 ? 'PM' : 'AM'
  const hour = h % 12 || 12
  return `${hour}:${String(m).padStart(2, '0')} ${ampm}`
}

function blockMinutes(block) {
  const [sh, sm] = block.startTime.split(':').map(Number)
  const [eh, em] = block.endTime.split(':').map(Number)
  return (eh * 60 + em) - (sh * 60 + sm)
}

function energyDots(level) {
  return Array.from({ length: 5 }, (_, i) =>
    i < level ? '\u25CF' : '\u25CB'
  ).join('')
}

export default function TimeBlockCard({ block, tasks = [], onComplete, onDefer }) {
  const colors = BLOCK_TYPE_COLORS[block.blockType] || BLOCK_TYPE_COLORS.flex
  const totalMinutes = blockMinutes(block)
  const usedMinutes = tasks.reduce((sum, t) => sum + (t.estimatedMinutes || 30), 0)
  const remainingMinutes = Math.max(0, totalMinutes - usedMinutes)

  const taskIds = tasks.map(t => t.id)

  const { setNodeRef, isOver } = useDroppable({ id: `block-${block.id}` })

  return (
    <div
      ref={setNodeRef}
      className={`rounded border-l-4 ${colors.border} ${colors.bg} ${
        isOver ? 'ring-1 ring-rs-gold/40' : ''
      } transition-all`}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-rs-border/20">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-[10px] text-rs-text-dim font-['Press_Start_2P'] shrink-0">
            {formatTime(block.startTime)}-{formatTime(block.endTime)}
          </span>
          <span className={`text-xs font-bold truncate ${colors.text}`}>
            {block.label}
          </span>
        </div>
        <span className={`text-[9px] shrink-0 ${colors.text}`} title={`Energy: ${block.energyRequired}/5`}>
          {energyDots(block.energyRequired)}
        </span>
      </div>

      {/* Body: task list */}
      <div className="px-2 py-1.5 space-y-1 min-h-[32px]">
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.length === 0 ? (
            <div className="text-[10px] text-rs-text-dim/50 text-center py-2 italic">
              {block.blockType === 'break' ? 'Break time' : 'Drop tasks here'}
            </div>
          ) : (
            tasks.map(task => (
              <TaskItem
                key={task.id}
                task={task}
                onComplete={onComplete}
                onDefer={onDefer}
              />
            ))
          )}
        </SortableContext>
      </div>

      {/* Footer: capacity */}
      {block.blockType !== 'break' && (
        <div className="flex items-center justify-between px-3 py-1 border-t border-rs-border/10">
          <span className="text-[9px] text-rs-text-dim">
            {usedMinutes}/{totalMinutes}m used
          </span>
          <span className={`text-[9px] ${remainingMinutes > 0 ? 'text-green-400/70' : 'text-red-400/70'}`}>
            {remainingMinutes}m free
          </span>
        </div>
      )}
    </div>
  )
}
