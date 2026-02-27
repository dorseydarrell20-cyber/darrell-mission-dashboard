import { useState, useMemo } from 'react'
import { Panel } from '../shared/Panel'
import RSIcon from '../shared/RSIcon'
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
    goals, milestones, celebration, totalEventXp,
    addGoal, deleteGoal, addMilestone, completeMilestone, dismissCelebration,
  } = useGoals()

  const [filter, setFilter] = useState('active')
  const [showForm, setShowForm] = useState(false)
  const [toast, setToast] = useState(null)

  const filteredGoals = useMemo(() => {
    let filtered = goals
    if (filter === 'active') filtered = getActiveGoals(goals)
    else if (filter === 'completed') filtered = goals.filter(g => g.status === 'completed')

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
        <Panel title="Achievement Diary" icon="trophy">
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
              className="rs-btn text-xs flex items-center gap-1"
            >
              {showForm ? (
                <><RSIcon name="x" size={12} /> Cancel</>
              ) : (
                <><RSIcon name="plus" size={12} /> Add Goal</>
              )}
            </button>
          </div>

          {showForm && (
            <div className="mb-4 p-3 border border-rs-stone/40 rounded-sm rs-stone-bg">
              <GoalForm onSave={handleAddGoal} onCancel={() => setShowForm(false)} />
            </div>
          )}

          {/* Filter tabs */}
          <div className="flex gap-1 mb-3">
            {FILTERS.map(f => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`text-[10px] px-3 py-1.5 rounded-sm transition-colors cursor-pointer ${
                  filter === f.key
                    ? 'bg-rs-stone/40 text-rs-gold border border-rs-stone'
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
              <RSIcon name="trophy" size={32} className="mx-auto mb-2 text-rs-text-dim" />
              <div className="font-['MedievalSharp'] text-lg rs-gold mb-1">
                {filter === 'completed' ? 'No completed goals yet' : 'No goals set'}
              </div>
              <div className="text-xs max-w-xs mx-auto">
                {filter === 'completed'
                  ? 'Complete milestones to finish goals and earn XP.'
                  : 'Set your first quest to start tracking progress.'}
              </div>
              {filter !== 'completed' && !showForm && (
                <button onClick={() => setShowForm(true)} className="rs-btn text-xs mt-3 flex items-center gap-1 mx-auto">
                  <RSIcon name="plus" size={12} /> Create First Goal
                </button>
              )}
            </div>
          )}
        </Panel>
      </div>

      {toast && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 rs-panel-stone rs-stone-bg px-4 py-2 text-xs text-rs-parchment shadow-lg animate-[quest-flash_0.3s_ease-out]">
          {toast}
        </div>
      )}
    </>
  )
}
