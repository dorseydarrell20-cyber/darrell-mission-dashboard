import { useState } from 'react'
import MilestoneForm from './MilestoneForm'

function BossIcon() {
  return (
    <span className="text-red-500 text-xs font-bold" title="Boss Fight">
      &#9876;
    </span>
  )
}

function CheckIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" className="inline">
      <path d="M2 5L4 7L8 3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function MilestoneList({ milestones, onComplete, onAddMilestone, goalId }) {
  const [showForm, setShowForm] = useState(false)
  const sorted = [...milestones].sort((a, b) => {
    // Completed last, then by sort_order
    if (a.status === 'completed' && b.status !== 'completed') return 1
    if (a.status !== 'completed' && b.status === 'completed') return -1
    return a.sort_order - b.sort_order
  })

  function handleSave(data) {
    onAddMilestone({ ...data, goal_id: goalId })
    setShowForm(false)
  }

  return (
    <div className="space-y-1">
      {sorted.map(m => {
        const isCompleted = m.status === 'completed'
        const isLocked = m.status === 'locked'

        return (
          <div
            key={m.id}
            className={`flex items-center gap-2 py-1.5 px-2 rounded transition-colors ${
              isCompleted
                ? 'opacity-60'
                : isLocked
                  ? 'opacity-40'
                  : 'hover:bg-rs-panel-light/30'
            }`}
          >
            {/* Checkbox */}
            <button
              onClick={() => !isCompleted && !isLocked && onComplete(m.id)}
              disabled={isCompleted || isLocked}
              className={`w-4 h-4 flex-shrink-0 flex items-center justify-center border-2 rounded-sm transition-all ${
                isCompleted
                  ? 'bg-gradient-to-br from-amber-700 to-amber-500 border-rs-gold text-white'
                  : isLocked
                    ? 'border-rs-border/30 bg-rs-bg/30 cursor-not-allowed'
                    : m.is_boss_fight
                      ? 'border-red-600/60 bg-rs-bg hover:border-red-500 hover:shadow-[0_0_6px_rgba(220,38,38,0.3)] cursor-pointer'
                      : 'border-rs-border bg-rs-bg hover:border-rs-gold cursor-pointer'
              }`}
            >
              {isCompleted && <CheckIcon />}
            </button>

            {/* Boss fight icon */}
            {m.is_boss_fight && <BossIcon />}

            {/* Title */}
            <span className={`text-xs flex-1 ${
              isCompleted ? 'line-through text-rs-text-dim' : 'text-rs-parchment'
            }`}>
              {m.title}
            </span>

            {/* XP badge */}
            <span className={`font-['Press_Start_2P'] text-[7px] px-1.5 py-0.5 rounded border ${
              m.is_boss_fight
                ? 'bg-red-900/30 border-red-600/40 text-red-400'
                : 'bg-rs-bg/50 border-rs-border/30 text-rs-gold'
            }`}>
              {m.xp_reward}xp
            </span>

            {/* Locked indicator */}
            {isLocked && (
              <span className="text-[9px] text-rs-text-dim" title="Locked">
                &#128274;
              </span>
            )}
          </div>
        )
      })}

      {/* Add milestone */}
      {showForm ? (
        <MilestoneForm
          onSave={handleSave}
          onCancel={() => setShowForm(false)}
        />
      ) : (
        <button
          onClick={() => setShowForm(true)}
          className="text-[10px] text-rs-text-dim hover:text-rs-gold transition-colors py-1 px-2"
        >
          + Add Milestone
        </button>
      )}
    </div>
  )
}
