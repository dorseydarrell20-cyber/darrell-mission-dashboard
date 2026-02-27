import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import TaskItem from './TaskItem'
import RSIcon from '../shared/RSIcon'

export default function OverflowQueue({ tasks = [], onComplete }) {
  const taskIds = tasks.map(t => t.id)

  const { setNodeRef, isOver } = useDroppable({ id: 'overflow-queue' })

  return (
    <div
      ref={setNodeRef}
      className={`rs-panel-stone rs-stone-bg mt-3 ${isOver ? 'ring-1 ring-amber-500/30' : ''} transition-all`}
    >
      <div className="flex items-center gap-2 px-3 py-2 border-b border-rs-stone/40">
        <RSIcon name="archive" size={14} className="text-rs-gold" />
        <span className="rs-gold text-sm font-bold tracking-wide uppercase font-['MedievalSharp']">
          Overflow Queue
        </span>
        <span className="ml-auto text-[10px] text-rs-text-dim">
          {tasks.length} task{tasks.length !== 1 ? 's' : ''}
        </span>
      </div>
      <div className="p-2">
        {tasks.length === 0 ? (
          <div className="text-center py-4 text-rs-text-dim text-xs">
            <RSIcon name="check" size={18} className="mx-auto mb-1 text-rs-gold/40" />
            <div>All tasks scheduled</div>
            <div className="text-[9px] mt-1">Deferred or unscheduled tasks appear here</div>
          </div>
        ) : (
          <div className="space-y-1">
            <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
              {tasks.map(task => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onComplete={onComplete}
                  onDefer={null}
                />
              ))}
            </SortableContext>
          </div>
        )}
      </div>
    </div>
  )
}
