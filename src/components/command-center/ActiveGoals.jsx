import { Link } from 'react-router-dom'
import { Panel } from '../shared/Panel'
import RSIcon from '../shared/RSIcon'
import { useGoals } from '../../hooks/useGoals'
import { getTopMilestones, getTierColor, getTierLabel } from '../../utils/goalHelpers'

export default function ActiveGoals() {
  const { goals, milestones } = useGoals()
  const topMilestones = getTopMilestones(goals, milestones, 3)

  const goalMap = Object.fromEntries(goals.map(g => [g.id, g]))

  return (
    <Panel title="Active Goals" icon="target">
      {topMilestones.length > 0 ? (
        <div className="space-y-1.5">
          {topMilestones.map(m => {
            const goal = goalMap[m.goal_id]
            const tierColors = goal ? getTierColor(goal.tier) : getTierColor('weekly')

            return (
              <div
                key={m.id}
                className="flex items-center gap-2 py-1.5 px-1 rounded-sm hover:bg-rs-panel-light/20 transition-colors"
              >
                {m.is_boss_fight ? (
                  <RSIcon name="skull" size={12} className="text-red-500 flex-shrink-0" />
                ) : (
                  <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${tierColors.dot}`} />
                )}

                <div className="flex-1 min-w-0">
                  <div className="text-xs text-rs-parchment truncate">{m.title}</div>
                  {goal && (
                    <div className="text-[9px] text-rs-text-dim truncate">
                      {goal.title}
                      <span className={`ml-1.5 ${tierColors.text}`}>
                        {getTierLabel(goal.tier)}
                      </span>
                    </div>
                  )}
                </div>

                <span className={`font-['Press_Start_2P'] text-[7px] px-1 py-0.5 rounded-sm border flex-shrink-0 ${
                  m.is_boss_fight
                    ? 'bg-red-900/30 border-red-600/40 text-red-400'
                    : 'bg-rs-bg/50 border-rs-stone/40 text-rs-gold'
                }`}>
                  {m.xp_reward}xp
                </span>
              </div>
            )
          })}

          <Link
            to="/goals"
            className="block text-center text-[10px] text-rs-text-dim hover:text-rs-gold transition-colors pt-1 border-t border-rs-stone/20 flex items-center justify-center gap-1"
          >
            View All Goals <RSIcon name="chevron-right" size={10} />
          </Link>
        </div>
      ) : (
        <div className="text-center py-3 text-rs-text-dim text-xs">
          <RSIcon name="target" size={24} className="mx-auto mb-1 text-rs-text-dim" />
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
