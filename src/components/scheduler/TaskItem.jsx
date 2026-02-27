import { useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { PACKS, PACK_ORDER } from '../../data/packs'
import RSIcon from '../shared/RSIcon'

const SOURCE_LABELS = {
  manual: null,
  notion: 'Notion',
  goal: 'Goal',
}

const PRIORITY_COLORS = {
  1: 'text-rs-text-dim',
  2: 'text-green-400',
  3: 'text-amber-400',
  4: 'text-orange-400',
  5: 'text-red-400',
}

export default function TaskItem({ task, onComplete, onDefer, isDragOverlay = false }) {
  const [optimisticDone, setOptimisticDone] = useState(null)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    disabled: isDragOverlay,
  })

  const style = isDragOverlay
    ? {}
    : {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.4 : 1,
      }

  const isDone = optimisticDone !== null ? optimisticDone : task.status === 'done'

  function handleComplete() {
    setOptimisticDone(task.status !== 'done')
    onComplete?.(task.id)
  }

  // Find category info
  const packSlug = PACK_ORDER.find(p => {
    const pack = PACKS[p]
    return pack && task.categoryId === p
  }) || null
  const pack = packSlug ? PACKS[packSlug] : null

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-2 px-2 py-1.5 rounded border transition-colors group ${
        isDone
          ? 'border-rs-border/20 bg-rs-bg/30 opacity-60'
          : 'border-rs-border/30 bg-rs-panel-light/50 hover:bg-rs-panel-light'
      } ${isDragOverlay ? 'shadow-lg shadow-black/50 border-rs-gold/50' : ''}`}
    >
      {/* Drag handle */}
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing text-rs-text-dim hover:text-rs-gold shrink-0 select-none"
        title="Drag to reorder"
      >
        <RSIcon name="grip" size={14} />
      </div>

      {/* Checkbox */}
      <button
        onClick={handleComplete}
        className={`shrink-0 w-4 h-4 rounded-sm border-2 flex items-center justify-center transition-all ${
          isDone
            ? 'border-rs-gold bg-gradient-to-br from-amber-700 to-amber-600'
            : 'border-rs-border bg-rs-bg hover:border-rs-gold/60'
        }`}
      >
        {isDone && <span className="text-[8px] text-white font-bold">\u2713</span>}
      </button>

      {/* Category color dot */}
      {pack && (
        <span
          className="shrink-0 w-2 h-2 rounded-full"
          style={{ backgroundColor: `var(--color-${pack.color})` }}
          title={pack.name}
        />
      )}

      {/* Title + time */}
      <div className="flex-1 min-w-0">
        <div className={`text-xs truncate ${isDone ? 'line-through text-rs-text-dim' : 'text-rs-parchment'}`}>
          {task.title}
        </div>
        {task.estimatedMinutes > 0 && (
          <div className="text-[9px] text-rs-text-dim">{task.estimatedMinutes}m</div>
        )}
      </div>

      {/* Priority badge */}
      <span className={`text-[9px] font-['Press_Start_2P'] shrink-0 ${PRIORITY_COLORS[task.priority] || 'text-rs-text-dim'}`}>
        P{task.priority || 3}
      </span>

      {/* Source badge */}
      {task.source && SOURCE_LABELS[task.source] && (
        <span className="text-[8px] px-1 py-0.5 rounded bg-rs-bg/60 border border-rs-border/30 text-rs-text-dim shrink-0">
          {SOURCE_LABELS[task.source]}
        </span>
      )}

      {/* Defer button */}
      {!isDone && onDefer && (
        <button
          onClick={() => onDefer(task.id)}
          className="opacity-0 group-hover:opacity-100 text-[9px] text-rs-text-dim hover:text-amber-400 transition-opacity shrink-0"
          title="Defer to overflow"
        >
          \u2192
        </button>
      )}
    </div>
  )
}
