import { useState, useEffect, useCallback, useMemo } from 'react'
import { loadGoals, saveGoals, loadMilestones, saveMilestones, loadXpEvents, saveXpEvents } from '../utils/storage'
import { calcGoalProgress } from '../utils/goalHelpers'

function uuid() {
  return crypto.randomUUID()
}

const DEFAULT_USER_ID = '00000000-0000-0000-0000-000000000001'

export function useGoals() {
  const [goals, setGoals] = useState([])
  const [milestones, setMilestones] = useState([])
  const [xpEvents, setXpEvents] = useState([])
  const [celebration, setCelebration] = useState(null)

  // Load from localStorage on mount
  useEffect(() => {
    setGoals(loadGoals())
    setMilestones(loadMilestones())
    setXpEvents(loadXpEvents())
  }, [])

  // Persist on change
  useEffect(() => { saveGoals(goals) }, [goals])
  useEffect(() => { saveMilestones(milestones) }, [milestones])
  useEffect(() => { saveXpEvents(xpEvents) }, [xpEvents])

  // ── Goal CRUD ──

  const addGoal = useCallback((goalData) => {
    const now = new Date().toISOString()
    const newGoal = {
      id: uuid(),
      user_id: DEFAULT_USER_ID,
      parent_id: goalData.parent_id || null,
      category_id: goalData.category_id || null,
      tier: goalData.tier || 'monthly',
      title: goalData.title,
      description: goalData.description || '',
      status: 'active',
      target_date: goalData.target_date || null,
      xp_reward: goalData.xp_reward || 100,
      progress_pct: 0,
      ai_breakdown: null,
      created_at: now,
      updated_at: now,
    }
    setGoals(prev => [...prev, newGoal])
    return newGoal
  }, [])

  const updateGoal = useCallback((id, updates) => {
    setGoals(prev => prev.map(g =>
      g.id === id
        ? { ...g, ...updates, updated_at: new Date().toISOString() }
        : g
    ))
  }, [])

  const deleteGoal = useCallback((id) => {
    setGoals(prev => prev.filter(g => g.id !== id))
    // Also remove milestones for this goal
    setMilestones(prev => prev.filter(m => m.goal_id !== id))
  }, [])

  // ── Milestone CRUD ──

  const addMilestone = useCallback((milestoneData) => {
    const now = new Date().toISOString()
    let newMilestone = null
    setMilestones(prev => {
      const goalMilestones = prev.filter(m => m.goal_id === milestoneData.goal_id)
      newMilestone = {
        id: uuid(),
        user_id: DEFAULT_USER_ID,
        goal_id: milestoneData.goal_id,
        title: milestoneData.title,
        xp_reward: milestoneData.xp_reward || 50,
        is_boss_fight: milestoneData.is_boss_fight || false,
        status: milestoneData.status || 'active',
        sort_order: milestoneData.sort_order ?? goalMilestones.length,
        created_at: now,
        updated_at: now,
      }
      const next = [...prev, newMilestone]
      // Recalculate parent goal progress using functional setState
      // to avoid stale closure over goals
      setGoals(gPrev => {
        const goal = gPrev.find(g => g.id === milestoneData.goal_id)
        if (!goal) return gPrev
        const pct = calcGoalProgress(goal, next)
        return gPrev.map(g =>
          g.id === goal.id ? { ...g, progress_pct: pct, updated_at: new Date().toISOString() } : g
        )
      })
      return next
    })
    return newMilestone
  }, [])

  const updateMilestone = useCallback((id, updates) => {
    setMilestones(prev => prev.map(m =>
      m.id === id
        ? { ...m, ...updates, updated_at: new Date().toISOString() }
        : m
    ))
  }, [])

  const completeMilestone = useCallback((id) => {
    let milestone = null
    let goal = null

    setMilestones(prev => {
      const next = prev.map(m => {
        if (m.id === id) {
          milestone = { ...m, status: 'completed', updated_at: new Date().toISOString() }
          return milestone
        }
        return m
      })

      // Find the parent goal and recalculate progress
      if (milestone) {
        goal = goals.find(g => g.id === milestone.goal_id)
        if (goal) {
          const pct = calcGoalProgress(goal, next)
          const allDone = pct === 100
          setGoals(gPrev => gPrev.map(g =>
            g.id === goal.id
              ? {
                  ...g,
                  progress_pct: pct,
                  status: allDone ? 'completed' : g.status,
                  updated_at: new Date().toISOString(),
                }
              : g
          ))
        }

        // Create XP event
        const xpEvent = {
          id: uuid(),
          user_id: DEFAULT_USER_ID,
          source_type: milestone.is_boss_fight ? 'boss_fight' : 'milestone',
          source_id: milestone.id,
          xp_amount: milestone.xp_reward,
          description: `Completed: ${milestone.title}`,
          earned_at: new Date().toISOString(),
        }
        setXpEvents(prev => [...prev, xpEvent])

        // Trigger celebration based on tier
        if (milestone.is_boss_fight) {
          setCelebration({
            type: 'epic',
            message: `BOSS DEFEATED: ${milestone.title} (+${milestone.xp_reward} XP)`,
          })
        } else if (goal) {
          const tier = goal.tier
          if (tier === 'quarterly' || tier === 'annual' || tier === 'decade') {
            setCelebration({
              type: 'medium',
              message: `Milestone complete: ${milestone.title} (+${milestone.xp_reward} XP)`,
            })
          } else {
            setCelebration({
              type: 'daily',
              message: `${milestone.title} (+${milestone.xp_reward} XP)`,
            })
          }
        }
      }

      return next
    })
  }, [goals])

  const dismissCelebration = useCallback(() => {
    setCelebration(null)
  }, [])

  // ── Goal Tree ──

  const getGoalTree = useCallback((goalId) => {
    const goal = goals.find(g => g.id === goalId)
    if (!goal) return null
    const children = goals.filter(g => g.parent_id === goalId)
    const goalMilestones = milestones
      .filter(m => m.goal_id === goalId)
      .sort((a, b) => a.sort_order - b.sort_order)
    return {
      ...goal,
      children: children.map(c => getGoalTree(c.id)),
      milestones: goalMilestones,
    }
  }, [goals, milestones])

  // Memoize the total XP from events
  const totalEventXp = useMemo(() => {
    return xpEvents.reduce((sum, e) => sum + e.xp_amount, 0)
  }, [xpEvents])

  return {
    goals,
    milestones,
    xpEvents,
    celebration,
    totalEventXp,
    addGoal,
    updateGoal,
    deleteGoal,
    addMilestone,
    updateMilestone,
    completeMilestone,
    dismissCelebration,
    getGoalTree,
  }
}
