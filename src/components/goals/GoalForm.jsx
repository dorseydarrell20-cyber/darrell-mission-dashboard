import { useState } from 'react'
import { PACKS, PACK_ORDER } from '../../data/packs'
import { getTierXpDefault, TIER_ORDER } from '../../utils/goalHelpers'

const TIER_OPTIONS = [
  { value: 'decade', label: 'Decade Vision' },
  { value: 'annual', label: 'Annual Goal' },
  { value: 'quarterly', label: 'Quarterly Target' },
  { value: 'monthly', label: 'Monthly Focus' },
  { value: 'weekly', label: 'Weekly Sprint' },
]

export default function GoalForm({ onSave, onCancel, initial }) {
  const [title, setTitle] = useState(initial?.title || '')
  const [tier, setTier] = useState(initial?.tier || 'monthly')
  const [categoryId, setCategoryId] = useState(initial?.category_id || '')
  const [targetDate, setTargetDate] = useState(initial?.target_date || '')
  const [xpReward, setXpReward] = useState(initial?.xp_reward || getTierXpDefault('monthly'))
  const [description, setDescription] = useState(initial?.description || '')

  function handleTierChange(e) {
    const newTier = e.target.value
    setTier(newTier)
    // Auto-adjust XP default if user hasn't manually changed it
    if (xpReward === getTierXpDefault(tier)) {
      setXpReward(getTierXpDefault(newTier))
    }
  }

  const today = new Date().toISOString().slice(0, 10)

  function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim()) return
    const xp = Number(xpReward)
    if (xp < 0) return
    if (targetDate && targetDate < today) return
    onSave({
      title: title.trim(),
      tier,
      category_id: categoryId || null,
      target_date: targetDate || null,
      xp_reward: xp || getTierXpDefault(tier),
      description: description.trim(),
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {/* Title */}
      <div>
        <label className="block text-[10px] text-rs-text-dim uppercase tracking-widest mb-1">
          Goal Title
        </label>
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="What do you want to achieve?"
          className="rs-input w-full text-sm"
          autoFocus
        />
      </div>

      {/* Tier + Category row */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[10px] text-rs-text-dim uppercase tracking-widest mb-1">
            Tier
          </label>
          <select
            value={tier}
            onChange={handleTierChange}
            className="rs-select w-full"
          >
            {TIER_OPTIONS.map(t => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[10px] text-rs-text-dim uppercase tracking-widest mb-1">
            Category
          </label>
          <select
            value={categoryId}
            onChange={e => setCategoryId(e.target.value)}
            className="rs-select w-full"
          >
            <option value="">None</option>
            {PACK_ORDER.map(slug => (
              <option key={slug} value={slug}>{PACKS[slug].name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Target Date + XP row */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-[10px] text-rs-text-dim uppercase tracking-widest mb-1">
            Target Date
          </label>
          <input
            type="date"
            value={targetDate}
            onChange={e => setTargetDate(e.target.value)}
            min={today}
            className="rs-input w-full text-xs"
          />
        </div>
        <div>
          <label className="block text-[10px] text-rs-text-dim uppercase tracking-widest mb-1">
            XP Reward
          </label>
          <input
            type="number"
            value={xpReward}
            onChange={e => setXpReward(e.target.value)}
            min={0}
            max={5000}
            className="rs-input w-full text-xs"
          />
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-[10px] text-rs-text-dim uppercase tracking-widest mb-1">
          Description
        </label>
        <textarea
          value={description}
          onChange={e => setDescription(e.target.value)}
          placeholder="Optional details..."
          rows={2}
          className="rs-input w-full text-xs resize-none"
        />
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-1">
        <button type="submit" className="rs-btn text-xs" disabled={!title.trim()}>
          {initial ? 'Update Goal' : 'Create Goal'}
        </button>
        <button type="button" onClick={onCancel} className="rs-btn rs-btn-danger text-xs">
          Cancel
        </button>
      </div>
    </form>
  )
}
