import { useState } from 'react'

export default function MilestoneForm({ onSave, onCancel }) {
  const [title, setTitle] = useState('')
  const [xpReward, setXpReward] = useState(50)
  const [isBossFight, setIsBossFight] = useState(false)

  function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim()) return
    onSave({
      title: title.trim(),
      xp_reward: Math.min(Math.max(Number(xpReward) || 50, 25), 500),
      is_boss_fight: isBossFight,
    })
    setTitle('')
    setXpReward(50)
    setIsBossFight(false)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 p-2 border border-rs-border/40 rounded bg-rs-bg/50">
      <input
        type="text"
        value={title}
        onChange={e => setTitle(e.target.value)}
        placeholder="Milestone title..."
        className="rs-input w-full text-xs"
        autoFocus
      />
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1">
          <label className="text-[9px] text-rs-text-dim uppercase">XP:</label>
          <input
            type="number"
            value={xpReward}
            onChange={e => setXpReward(e.target.value)}
            min={25}
            max={500}
            className="rs-input w-16 text-[10px] px-1 py-0.5"
          />
        </div>
        <label className="flex items-center gap-1.5 cursor-pointer">
          <input
            type="checkbox"
            checked={isBossFight}
            onChange={e => setIsBossFight(e.target.checked)}
            className="accent-red-600"
          />
          <span className="text-[9px] text-red-400 uppercase tracking-wide font-bold">
            Boss Fight
          </span>
        </label>
        <div className="flex-1" />
        <button type="submit" className="rs-btn text-[10px] py-1 px-3" disabled={!title.trim()}>
          Add
        </button>
        <button type="button" onClick={onCancel} className="text-[10px] text-rs-text-dim hover:text-rs-parchment">
          Cancel
        </button>
      </div>
    </form>
  )
}
