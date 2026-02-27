import { useState } from 'react'
import { PACKS } from '../../data/packs'
import { getTierLabel, getTierColor } from '../../utils/goalHelpers'
import { XPBar } from '../shared/Panel'
import RSIcon from '../shared/RSIcon'
import MilestoneList from './MilestoneList'
import SimulateButton from '../strategy/SimulateButton'

const TIER_CLASS_MAP = {
  decade: 'rs-tier-master',
  annual: 'rs-tier-elite',
  quarterly: 'rs-tier-hard',
  monthly: 'rs-tier-medium',
  weekly: 'rs-tier-easy',
}

export default function GoalCard({
  goal, milestones, onCompleteMilestone, onAddMilestone, onDelete, onAiBreakdown,
}) {
  const [expanded, setExpanded] = useState(false)
  const tierColors = getTierColor(goal.tier)
  const goalMilestones = milestones.filter(m => m.goal_id === goal.id)
  const completedCount = goalMilestones.filter(m => m.status === 'completed').length
  const totalCount = goalMilestones.length
  const pack = goal.category_id ? PACKS[goal.category_id] : null

  const isCompleted = goal.status === 'completed'
  const isAbandoned = goal.status === 'abandoned'
  const tierCls = TIER_CLASS_MAP[goal.tier] || 'rs-tier-easy'

  return (
    <div className={`rs-panel-stone rounded-sm transition-all ${tierCls} ${
      isCompleted ? 'opacity-70' : isAbandoned ? 'opacity-50' : ''
    }`}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full text-left p-3 flex items-start gap-2.5 cursor-pointer"
      >
        <RSIcon
          name={expanded ? 'chevron-down' : 'chevron-right'}
          size={12}
          className="text-rs-text-dim mt-0.5 flex-shrink-0"
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-[8px] font-['Press_Start_2P'] px-1.5 py-0.5 rounded-sm border ${tierColors.badge}`}>
              {getTierLabel(goal.tier).toUpperCase()}
            </span>
            {pack && (
              <span className="flex items-center gap-1">
                <RSIcon name={pack.icon} size={10} style={{ color: `var(--color-${pack.color})` }} />
                <span className="text-[9px] text-rs-text-dim">{pack.name}</span>
              </span>
            )}
            {isCompleted && (
              <span className="text-[8px] font-['Press_Start_2P'] text-rs-quest-complete flex items-center gap-0.5">
                <RSIcon name="check" size={10} /> COMPLETE
              </span>
            )}
            {isAbandoned && (
              <span className="text-[8px] font-['Press_Start_2P'] text-rs-text-dim">ABANDONED</span>
            )}
          </div>

          <div className={`font-['MedievalSharp'] text-base leading-tight ${
            isCompleted ? 'text-rs-gold' : 'text-rs-parchment'
          }`}>
            {goal.title}
          </div>

          <div className="mt-2 flex items-center gap-3">
            <div className="flex-1">
              <XPBar current={goal.progress_pct} max={100} gold={isCompleted} label={null} />
            </div>
            <span className="text-[9px] text-rs-text-dim whitespace-nowrap">
              {completedCount}/{totalCount} milestones
            </span>
          </div>

          {goal.target_date && (
            <div className="text-[9px] text-rs-text-dim mt-1 flex items-center gap-1">
              <RSIcon name="clock" size={10} />
              Target: {new Date(goal.target_date + 'T00:00:00').toLocaleDateString('en-US', {
                month: 'short', day: 'numeric', year: 'numeric'
              })}
            </div>
          )}
        </div>

        <span className="font-['Press_Start_2P'] text-[8px] text-rs-gold bg-rs-bg/50 border border-rs-stone/40 rounded-sm px-1.5 py-1 flex-shrink-0">
          {goal.xp_reward}xp
        </span>
      </button>

      {expanded && (
        <div className="border-t border-rs-stone/30 px-3 pb-3 pt-2">
          {goal.description && (
            <p className="text-xs text-rs-text-dim mb-2 italic">{goal.description}</p>
          )}

          <MilestoneList
            milestones={goalMilestones}
            goalId={goal.id}
            onComplete={onCompleteMilestone}
            onAddMilestone={onAddMilestone}
          />

          <div className="flex gap-2 mt-3 pt-2 border-t border-rs-stone/20">
            <button
              onClick={(e) => { e.stopPropagation(); onAiBreakdown(goal.id) }}
              className="rs-btn text-[9px] py-1 px-2 opacity-70 flex items-center gap-1"
            >
              <RSIcon name="brain" size={10} /> AI Breakdown
            </button>
            <SimulateButton type="goal" id={goal.id} label="Simulate" />
            {!isCompleted && (
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(goal.id) }}
                className="rs-btn rs-btn-danger text-[9px] py-1 px-2 flex items-center gap-1"
              >
                <RSIcon name="trash" size={10} /> Delete
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
