import { useState, useMemo } from 'react'
import { Panel } from '../shared/Panel'
import { useGoals } from '../../hooks/useGoals'
import { getActiveGoals, TIER_ORDER } from '../../utils/goalHelpers'
import GoalCard from './GoalCard'
import GoalForm from './GoalForm'
import GoalCelebration from './GoalCelebration'

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' },
]

export default function GoalTrackerPage() {
  const {
    goals,
    milestones,
    celebration,
    totalEventXp,
    addGoal,
    deleteGoal,
    addMilestone,
    completeMilestone,
    dismissCelebration,
  } = useGoals()

  const [filter, setFilter] = useState('active')
  const [showForm, setShowForm] = useState(false)
  const [toast, setToast] = useState(null)

  // Filter goals
  const filteredGoals = useMemo(() => {
    let filtered = goals
    if (filter === 'active') filtered = getActiveGoals(goals)
    else if (filter === 'completed') filtered = goals.filter(g => g.status === 'completed')

    // Sort by tier priority (decade first) then by creation date
    return [...filtered].sort((a, b) => {
      const tierA = TIER_ORDER.indexOf(a.tier)
      const tierB = TIER_ORDER.indexOf(b.tier)
      if (tierA !== tierB) return tierA - tierB
      return new Date(b.created_at) - new Date(a.created_at)
    })
  }, [goals, filter])

  function handleAddGoal(data) {
    addGoal(data)
    setShowForm(false)
  }

  function handleAiBreakdown() {
    setToast('AI Breakdown coming in Phase 5')
    setTimeout(() => setToast(null), 3000)
  }

  return (
    <>
      <GoalCelebration celebration={celebration} onDismiss={dismissCelebration} />

      <div className="space-y-3">
        {/* Header */}
        <Panel title="Goal Tracker" icon="&#127919;">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <span className="font-['Press_Start_2P'] text-[9px] text-rs-gold">
                {totalEventXp} XP
              </span>
              <span className="text-[9px] text-rs-text-dim">
                from {goals.filter(g => g.status === 'completed').length} completed goals
              </span>
            </div>
            <button
              onClick={() => setShowForm(!showForm)}
              className="rs-btn text-xs"
            >
              {showForm ? 'Cancel' : '+ Add Goal'}
            </button>
          </div>

          {/* Add goal form */}
          {showForm && (
            <div className="mb-4 p-3 border border-rs-border/30 rounded bg-rs-bg/30">
              <GoalForm
                onSave={handleAddGoal}
                onCancel={() => setShowForm(false)}
              />
            </div>
          )}

          {/* Filter tabs */}
          <div className="flex gap-1 mb-3">
            {FILTERS.map(f => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`text-[10px] px-3 py-1.5 rounded transition-colors ${
                  filter === f.key
                    ? 'bg-rs-border/30 text-rs-gold border border-rs-border/50'
                    : 'text-rs-text-dim hover:text-rs-parchment border border-transparent'
                }`}
              >
                {f.label}
                {f.key === 'active' && (
                  <span className="ml-1 font-['Press_Start_2P'] text-[7px]">
                    {getActiveGoals(goals).length}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Goal list */}
          {filteredGoals.length > 0 ? (
            <div className="space-y-2">
              {filteredGoals.map(goal => (
                <GoalCard
                  key={goal.id}
                  goal={goal}
                  milestones={milestones}
                  onCompleteMilestone={completeMilestone}
                  onAddMilestone={addMilestone}
                  onDelete={deleteGoal}
                  onAiBreakdown={handleAiBreakdown}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-rs-text-dim">
              <div className="text-3xl mb-2">&#127919;</div>
              <div className="font-['MedievalSharp'] text-lg rs-gold mb-1">
                {filter === 'completed' ? 'No completed goals yet' : 'No goals set'}
              </div>
              <div className="text-xs max-w-xs mx-auto">
                {filter === 'completed'
                  ? 'Complete milestones to finish goals and earn XP.'
                  : 'Set your first quest to start tracking progress.'}
              </div>
              {filter !== 'completed' && !showForm && (
                <button
                  onClick={() => setShowForm(true)}
                  className="rs-btn text-xs mt-3"
                >
                  + Create First Goal
                </button>
              )}
            </div>
          )}
        </Panel>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 bg-rs-panel border border-rs-border rounded px-4 py-2 text-xs text-rs-parchment shadow-lg animate-[quest-flash_0.3s_ease-out]">
          {toast}
        </div>
      )}
    </>
  )
}
