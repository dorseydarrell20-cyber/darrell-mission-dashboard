import { Link } from 'react-router-dom'
import { Panel } from '../shared/Panel'
import { useGoals } from '../../hooks/useGoals'
import { getTopMilestones, getTierColor, getTierLabel } from '../../utils/goalHelpers'

function BossIcon() {
  return (
    <span className="text-red-500 text-[9px] font-bold" title="Boss Fight">
      &#9876;
    </span>
  )
}

export default function ActiveGoals() {
  const { goals, milestones } = useGoals()
  const topMilestones = getTopMilestones(goals, milestones, 3)

  // Build a goal lookup for milestone display
  const goalMap = Object.fromEntries(goals.map(g => [g.id, g]))

  return (
    <Panel title="Active Goals" icon="&#127919;">
      {topMilestones.length > 0 ? (
        <div className="space-y-1.5">
          {topMilestones.map(m => {
            const goal = goalMap[m.goal_id]
            const tierColors = goal ? getTierColor(goal.tier) : getTierColor('weekly')

            return (
              <div
                key={m.id}
                className="flex items-center gap-2 py-1.5 px-1 rounded hover:bg-rs-panel-light/20 transition-colors"
              >
                {/* Boss icon or bullet */}
                {m.is_boss_fight ? (
                  <BossIcon />
                ) : (
                  <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${tierColors.dot}`} />
                )}

                <div className="flex-1 min-w-0">
                  {/* Milestone title */}
                  <div className="text-xs text-rs-parchment truncate">{m.title}</div>
                  {/* Parent goal name + tier */}
                  {goal && (
                    <div className="text-[9px] text-rs-text-dim truncate">
                      {goal.title}
                      <span className={`ml-1.5 ${tierColors.text}`}>
                        {getTierLabel(goal.tier)}
                      </span>
                    </div>
                  )}
                </div>

                {/* XP badge */}
                <span className={`font-['Press_Start_2P'] text-[7px] px-1 py-0.5 rounded border flex-shrink-0 ${
                  m.is_boss_fight
                    ? 'bg-red-900/30 border-red-600/40 text-red-400'
                    : 'bg-rs-bg/50 border-rs-border/30 text-rs-gold'
                }`}>
                  {m.xp_reward}xp
                </span>
              </div>
            )
          })}

          {/* View All link */}
          <Link
            to="/goals"
            className="block text-center text-[10px] text-rs-text-dim hover:text-rs-gold transition-colors pt-1 border-t border-rs-border/15"
          >
            View All Goals
          </Link>
        </div>
      ) : (
        <div className="text-center py-3 text-rs-text-dim text-xs">
          <div className="text-lg mb-1">&#127919;</div>
          <div>No active goals yet</div>
          <Link
            to="/goals"
            className="text-[10px] text-rs-gold hover:text-rs-gold-bright transition-colors mt-1 inline-block"
          >
            Set your first quest
          </Link>
        </div>
      )}
    </Panel>
  )
}
