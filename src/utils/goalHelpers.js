// ═══════════════════════════════════════════
//  GOAL HELPERS — Pure utility functions
// ═══════════════════════════════════════════

const TIER_ORDER = ['decade', 'annual', 'quarterly', 'monthly', 'weekly']

const TIER_LABELS = {
  decade: 'Decade Vision',
  annual: 'Annual Goal',
  quarterly: 'Quarterly Target',
  monthly: 'Monthly Focus',
  weekly: 'Weekly Sprint',
}

const TIER_COLORS = {
  decade: {
    bg: 'bg-purple-900/30',
    border: 'border-purple-500/50',
    text: 'text-purple-300',
    dot: 'bg-purple-400',
    badge: 'bg-purple-900/50 text-purple-300 border-purple-500/40',
  },
  annual: {
    bg: 'bg-yellow-900/30',
    border: 'border-yellow-500/50',
    text: 'text-yellow-300',
    dot: 'bg-yellow-400',
    badge: 'bg-yellow-900/50 text-yellow-300 border-yellow-500/40',
  },
  quarterly: {
    bg: 'bg-blue-900/30',
    border: 'border-blue-500/50',
    text: 'text-blue-300',
    dot: 'bg-blue-400',
    badge: 'bg-blue-900/50 text-blue-300 border-blue-500/40',
  },
  monthly: {
    bg: 'bg-green-900/30',
    border: 'border-green-500/50',
    text: 'text-green-300',
    dot: 'bg-green-400',
    badge: 'bg-green-900/50 text-green-300 border-green-500/40',
  },
  weekly: {
    bg: 'bg-slate-800/30',
    border: 'border-slate-500/50',
    text: 'text-slate-300',
    dot: 'bg-slate-400',
    badge: 'bg-slate-800/50 text-slate-300 border-slate-500/40',
  },
}

const TIER_XP_DEFAULTS = {
  decade: 1000,
  annual: 500,
  quarterly: 250,
  monthly: 100,
  weekly: 50,
}

/**
 * Calculate goal progress as 0-100 based on completed milestones
 */
export function calcGoalProgress(goal, milestones) {
  const goalMilestones = milestones.filter(m => m.goal_id === goal.id)
  if (goalMilestones.length === 0) return 0
  const completed = goalMilestones.filter(m => m.status === 'completed').length
  return Math.round((completed / goalMilestones.length) * 100)
}

/**
 * Filter to active goals only
 */
export function getActiveGoals(goals) {
  return goals.filter(g => g.status === 'active')
}

/**
 * Get the next N active milestones across all goals, sorted by tier priority
 */
export function getTopMilestones(goals, milestones, limit = 3) {
  const activeGoals = goals.filter(g => g.status === 'active')
  const goalMap = Object.fromEntries(activeGoals.map(g => [g.id, g]))

  return milestones
    .filter(m => m.status === 'active' && goalMap[m.goal_id])
    .sort((a, b) => {
      const goalA = goalMap[a.goal_id]
      const goalB = goalMap[b.goal_id]
      // Boss fights first
      if (a.is_boss_fight && !b.is_boss_fight) return -1
      if (!a.is_boss_fight && b.is_boss_fight) return 1
      // Then by tier priority (weekly first -- more urgent)
      const tierA = TIER_ORDER.indexOf(goalA?.tier || 'weekly')
      const tierB = TIER_ORDER.indexOf(goalB?.tier || 'weekly')
      if (tierA !== tierB) return tierB - tierA
      // Then by sort_order
      return a.sort_order - b.sort_order
    })
    .slice(0, limit)
}

/**
 * Get display label for a tier
 */
export function getTierLabel(tier) {
  return TIER_LABELS[tier] || tier
}

/**
 * Get tailwind color classes for a tier
 */
export function getTierColor(tier) {
  return TIER_COLORS[tier] || TIER_COLORS.weekly
}

/**
 * Get default XP reward for a tier
 */
export function getTierXpDefault(tier) {
  return TIER_XP_DEFAULTS[tier] || 100
}

export { TIER_ORDER, TIER_LABELS, TIER_COLORS, TIER_XP_DEFAULTS }
