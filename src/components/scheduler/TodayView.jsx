import { useState, useMemo } from 'react'
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable'
import TimeBlockCard from './TimeBlockCard'
import OverflowQueue from './OverflowQueue'
import TaskItem from './TaskItem'
import TaskForm from './TaskForm'
import EnergyBanner from './EnergyBanner'
import RSIcon from '../shared/RSIcon'
import { toDateStr, formatDateShort } from '../../utils/dates'

export default function TodayView({
  timeBlocks,
  todayTasks,
  overflow,
  energyLevel,
  onAddTask,
  onCompleteTask,
  onDeferTask,
  onReorderTask,
}) {
  const [showForm, setShowForm] = useState(false)
  const [activeId, setActiveId] = useState(null)

  const today = toDateStr()

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  // Group tasks by time block
  const { blockTasks, unassigned } = useMemo(() => {
    const assigned = {}
    const unassignedList = []

    for (const block of timeBlocks) {
      assigned[block.id] = []
    }

    for (const task of todayTasks) {
      if (task.timeBlockId && assigned[task.timeBlockId]) {
        assigned[task.timeBlockId].push(task)
      } else {
        unassignedList.push(task)
      }
    }

    // Sort tasks within each block by sortOrder
    for (const blockId of Object.keys(assigned)) {
      assigned[blockId].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
    }

    return { blockTasks: assigned, unassigned: unassignedList }
  }, [timeBlocks, todayTasks])

  // Combine unassigned today tasks into overflow for display
  const allOverflow = useMemo(() => {
    return [...unassigned, ...overflow]
  }, [unassigned, overflow])

  // Find the dragged task for overlay
  const activeTask = useMemo(() => {
    if (!activeId) return null
    return [...todayTasks, ...overflow].find(t => t.id === activeId) || null
  }, [activeId, todayTasks, overflow])

  function handleDragStart(event) {
    setActiveId(event.active.id)
  }

  function handleDragEnd(event) {
    const { active, over } = event
    setActiveId(null)

    if (!over) return

    const taskId = active.id

    // Determine target container
    let targetBlockId = null
    const overId = String(over.id)

    if (overId.startsWith('block-')) {
      // Dropped on a block droppable zone
      targetBlockId = overId.replace('block-', '')
    } else if (overId === 'overflow-queue') {
      // Dropped on overflow
      targetBlockId = null
      onDeferTask(taskId)
      return
    } else {
      // Dropped on another task -- find which block that task is in
      const overTask = [...todayTasks, ...overflow].find(t => t.id === overId)
      if (overTask && overTask.timeBlockId) {
        targetBlockId = overTask.timeBlockId
      } else {
        // Task is in overflow or unassigned
        onDeferTask(taskId)
        return
      }
    }

    if (targetBlockId) {
      // Find the index in the target block
      const targetTasks = blockTasks[targetBlockId] || []
      const overIndex = targetTasks.findIndex(t => t.id === overId)
      const newIndex = overIndex >= 0 ? overIndex : targetTasks.length
      onReorderTask(taskId, targetBlockId, newIndex)
    }
  }

  function handleAddTask(taskData) {
    onAddTask({ ...taskData, scheduledDate: today })
    setShowForm(false)
  }

  return (
    <div className="space-y-3">
      {/* Date header */}
      <div className="flex items-center justify-between">
        <div className="font-['MedievalSharp'] text-lg rs-gold">
          {formatDateShort(today)}
        </div>
        <button
          onClick={() => setShowForm(prev => !prev)}
          className="rs-btn text-[10px] px-3 py-1 flex items-center gap-1"
        >
          {showForm ? <><RSIcon name="x" size={10} /> Cancel</> : <><RSIcon name="plus" size={10} /> Add Task</>}
        </button>
      </div>

      {/* Energy banner */}
      <EnergyBanner energyLevel={energyLevel} />

      {/* Inline add form */}
      {showForm && (
        <TaskForm
          onSubmit={handleAddTask}
          onCancel={() => setShowForm(false)}
        />
      )}

      {/* Timeline of time blocks */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <div className="space-y-2">
          {timeBlocks.map(block => (
            <TimeBlockCard
              key={block.id}
              block={block}
              tasks={blockTasks[block.id] || []}
              onComplete={onCompleteTask}
              onDefer={onDeferTask}
            />
          ))}
        </div>

        {/* Overflow */}
        <OverflowQueue
          tasks={allOverflow}
          onComplete={onCompleteTask}
        />

        {/* Drag overlay */}
        <DragOverlay>
          {activeTask ? (
            <TaskItem task={activeTask} isDragOverlay />
          ) : null}
        </DragOverlay>
      </DndContext>

      {/* Empty state */}
      {todayTasks.length === 0 && overflow.length === 0 && !showForm && (
        <div className="text-center py-6 text-rs-text-dim">
          <RSIcon name="calendar" size={32} className="mx-auto mb-2 text-rs-gold/40" />
          <div className="font-['MedievalSharp'] text-lg rs-gold mb-1">No tasks yet</div>
          <div className="text-xs">Add your first task to start scheduling your day</div>
        </div>
      )}
    </div>
  )
}
