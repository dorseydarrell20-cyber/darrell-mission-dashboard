import { useState } from 'react'
import { PACKS } from '../../data/packs'
import { getTierLabel, getTierColor } from '../../utils/goalHelpers'
import { XPBar } from '../shared/Panel'
import MilestoneList from './MilestoneList'
import SimulateButton from '../strategy/SimulateButton'

function ChevronIcon({ open }) {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      className={`transition-transform ${open ? 'rotate-90' : ''}`}
      fill="none"
    >
      <path d="M4 2L8 6L4 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export default function GoalCard({
  goal,
  milestones,
  onCompleteMilestone,
  onAddMilestone,
  onDelete,
  onAiBreakdown,
}) {
  const [expanded, setExpanded] = useState(false)
  const tierColors = getTierColor(goal.tier)
  const goalMilestones = milestones.filter(m => m.goal_id === goal.id)
  const completedCount = goalMilestones.filter(m => m.status === 'completed').length
  const totalCount = goalMilestones.length
  const pack = goal.category_id ? PACKS[goal.category_id] : null

  const isCompleted = goal.status === 'completed'
  const isAbandoned = goal.status === 'abandoned'

  return (
    <div className={`border rounded transition-all ${
      isCompleted
        ? 'border-rs-gold/30 bg-rs-panel-light/20 opacity-70'
        : isAbandoned
          ? 'border-rs-border/20 bg-rs-bg/30 opacity-50'
          : `border-rs-border/40 bg-rs-panel/40 hover:border-rs-border/60`
    }`}>
      {/* Header - clickable to expand */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-3 flex items-start gap-2.5"
      >
        {/* Expand chevron */}
        <span className="text-rs-text-dim mt-0.5 flex-shrink-0">
          <ChevronIcon open={expanded} />
        </span>

        <div className="flex-1 min-w-0">
          {/* Top row: tier badge + category */}
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-[8px] font-['Press_Start_2P'] px-1.5 py-0.5 rounded border ${tierColors.badge}`}>
              {getTierLabel(goal.tier).toUpperCase()}
            </span>
            {pack && (
              <span className="flex items-center gap-1">
                <span className={`w-2 h-2 rounded-full`} style={{ backgroundColor: `var(--color-${pack.color})` }} />
                <span className="text-[9px] text-rs-text-dim">{pack.name}</span>
              </span>
            )}
            {isCompleted && (
              <span className="text-[8px] font-['Press_Start_2P'] text-rs-gold">COMPLETE</span>
            )}
            {isAbandoned && (
              <span className="text-[8px] font-['Press_Start_2P'] text-rs-text-dim">ABANDONED</span>
            )}
          </div>

          {/* Title */}
          <div className={`font-['MedievalSharp'] text-base leading-tight ${
            isCompleted ? 'text-rs-gold' : 'text-rs-parchment'
          }`}>
            {goal.title}
          </div>

          {/* Progress bar + milestone count */}
          <div className="mt-2 flex items-center gap-3">
            <div className="flex-1">
              <XPBar
                current={goal.progress_pct}
                max={100}
                gold={isCompleted}
                label={null}
              />
            </div>
            <span className="text-[9px] text-rs-text-dim whitespace-nowrap">
              {completedCount}/{totalCount} milestones
            </span>
          </div>

          {/* Target date */}
          {goal.target_date && (
            <div className="text-[9px] text-rs-text-dim mt-1">
              Target: {new Date(goal.target_date + 'T00:00:00').toLocaleDateString('en-US', {
                month: 'short', day: 'numeric', year: 'numeric'
              })}
            </div>
          )}
        </div>

        {/* XP reward badge */}
        <span className="font-['Press_Start_2P'] text-[8px] text-rs-gold bg-rs-bg/50 border border-rs-border/30 rounded px-1.5 py-1 flex-shrink-0">
          {goal.xp_reward}xp
        </span>
      </button>

      {/* Expanded: milestones + actions */}
      {expanded && (
        <div className="border-t border-rs-border/20 px-3 pb-3 pt-2">
          {/* Description */}
          {goal.description && (
            <p className="text-xs text-rs-text-dim mb-2 italic">{goal.description}</p>
          )}

          {/* Milestones */}
          <MilestoneList
            milestones={goalMilestones}
            goalId={goal.id}
            onComplete={onCompleteMilestone}
            onAddMilestone={onAddMilestone}
          />

          {/* Actions */}
          <div className="flex gap-2 mt-3 pt-2 border-t border-rs-border/15">
            <button
              onClick={(e) => { e.stopPropagation(); onAiBreakdown(goal.id) }}
              className="rs-btn text-[9px] py-1 px-2 opacity-70"
            >
              AI Breakdown
            </button>
            <SimulateButton type="goal" id={goal.id} label="Simulate" />
            {!isCompleted && (
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(goal.id) }}
                className="rs-btn rs-btn-danger text-[9px] py-1 px-2"
              >
                Delete
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
