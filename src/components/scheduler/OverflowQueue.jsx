import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import TaskItem from './TaskItem'

export default function OverflowQueue({ tasks = [], onComplete }) {
  const taskIds = tasks.map(t => t.id)

  const { setNodeRef, isOver } = useDroppable({ id: 'overflow-queue' })

  return (
    <div
      ref={setNodeRef}
      className={`rs-panel ${isOver ? 'ring-1 ring-amber-500/30' : ''} transition-all`}
    >
      <div className="rs-panel-title">
        <span className="text-base">&#128229;</span>
        <span className="rs-gold text-sm font-bold tracking-wide uppercase">
          Overflow Queue
        </span>
        <span className="ml-auto text-[10px] text-rs-text-dim">
          {tasks.length} task{tasks.length !== 1 ? 's' : ''}
        </span>
      </div>
      <div className="rs-panel-body">
        {tasks.length === 0 ? (
          <div className="text-center py-4 text-rs-text-dim text-xs">
            <div className="text-lg mb-1">&#9745;</div>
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
