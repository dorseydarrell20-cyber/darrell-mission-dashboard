import { useState } from 'react'
import { PACKS, PACK_ORDER } from '../../data/packs'

export default function TaskForm({ onSubmit, onCancel, initialData = null }) {
  const [title, setTitle] = useState(initialData?.title || '')
  const [categoryId, setCategoryId] = useState(initialData?.categoryId || '')
  const [estimatedMinutes, setEstimatedMinutes] = useState(initialData?.estimatedMinutes || 30)
  const [priority, setPriority] = useState(initialData?.priority || 3)
  const [description, setDescription] = useState(initialData?.description || '')

  function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim()) return
    onSubmit({
      title: title.trim(),
      categoryId: categoryId || null,
      estimatedMinutes: Number(estimatedMinutes) || 30,
      priority: Number(priority) || 3,
      description: description.trim(),
    })
    if (!initialData) {
      setTitle('')
      setDescription('')
      setCategoryId('')
      setEstimatedMinutes(30)
      setPriority(3)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-2 p-3 border border-rs-border/40 rounded bg-rs-panel-light/30">
      {/* Title */}
      <input
        type="text"
        value={title}
        onChange={e => setTitle(e.target.value)}
        placeholder="Task title..."
        className="rs-input w-full text-xs"
        autoFocus
      />

      <div className="flex gap-2 flex-wrap">
        {/* Category */}
        <select
          value={categoryId}
          onChange={e => setCategoryId(e.target.value)}
          className="rs-select flex-1 min-w-[100px]"
        >
          <option value="">No category</option>
          {PACK_ORDER.map(slug => (
            <option key={slug} value={slug}>{PACKS[slug].emoji} {PACKS[slug].name}</option>
          ))}
        </select>

        {/* Estimated minutes */}
        <div className="flex items-center gap-1">
          <input
            type="number"
            value={estimatedMinutes}
            onChange={e => setEstimatedMinutes(e.target.value)}
            min={5}
            max={480}
            step={5}
            className="rs-input w-16 text-xs text-center"
          />
          <span className="text-[10px] text-rs-text-dim">min</span>
        </div>

        {/* Priority */}
        <div className="flex items-center gap-1">
          <span className="text-[10px] text-rs-text-dim">P</span>
          <select
            value={priority}
            onChange={e => setPriority(Number(e.target.value))}
            className="rs-select w-12"
          >
            {[1, 2, 3, 4, 5].map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Description (optional) */}
      <textarea
        value={description}
        onChange={e => setDescription(e.target.value)}
        placeholder="Description (optional)..."
        rows={2}
        className="rs-input w-full text-xs resize-none"
      />

      {/* Actions */}
      <div className="flex gap-2 justify-end">
        {onCancel && (
          <button type="button" onClick={onCancel} className="rs-btn text-[10px] px-3 py-1">
            Cancel
          </button>
        )}
        <button type="submit" className="rs-btn text-[10px] px-3 py-1" disabled={!title.trim()}>
          {initialData ? 'Update' : 'Add Task'}
        </button>
      </div>
    </form>
  )
}
