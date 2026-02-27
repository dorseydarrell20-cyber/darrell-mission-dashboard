import { useState } from 'react'
import { Panel } from '../shared/Panel'
import { useScheduler } from '../../hooks/useScheduler'
import { useTimeBlocks } from '../../hooks/useTimeBlocks'
import { useDayLog } from '../../hooks/useDayLog'
import { useHabits } from '../../hooks/useHabits'
import TodayView from './TodayView'
import WeekView from './WeekView'
import SimulateButton from '../strategy/SimulateButton'

const TABS = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'Week' },
]

export default function SchedulerPage() {
  const [activeTab, setActiveTab] = useState('today')
  const { timeBlocks } = useTimeBlocks()
  const {
    tasks,
    todayTasks,
    overflow,
    totalXpToday,
    addTask,
    completeTask,
    deferTask,
    reorderTask,
  } = useScheduler()
  const { habits } = useHabits()
  const { log } = useDayLog(habits)

  const energyLevel = log.energyLevel

  function handleSelectDay() {
    setActiveTab('today')
  }

  return (
    <div className="space-y-3">
      {/* Header panel with tabs */}
      <Panel title="Smart Scheduler" icon="&#128197;">
        <div className="space-y-3">
          {/* Tab bar */}
          <div className="flex gap-1">
            {TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`rs-btn text-[10px] px-4 py-1.5 ${
                  activeTab === tab.id
                    ? 'border-rs-gold text-rs-gold-bright'
                    : 'opacity-60'
                }`}
              >
                {tab.label}
              </button>
            ))}

            {/* XP today + Optimize */}
            <div className="ml-auto flex items-center gap-2">
              {totalXpToday > 0 && (
                <span className="text-[9px] font-['Press_Start_2P'] rs-gold-bright">
                  +{totalXpToday} XP
                </span>
              )}
              <SimulateButton type="schedule" label="Optimize" />
            </div>
          </div>

          {/* Tab content */}
          {activeTab === 'today' && (
            <TodayView
              timeBlocks={timeBlocks}
              todayTasks={todayTasks}
              overflow={overflow}
              energyLevel={energyLevel}
              onAddTask={addTask}
              onCompleteTask={completeTask}
              onDeferTask={deferTask}
              onReorderTask={reorderTask}
            />
          )}

          {activeTab === 'week' && (
            <WeekView
              timeBlocks={timeBlocks}
              tasks={tasks}
              onSelectDay={handleSelectDay}
            />
          )}
        </div>
      </Panel>
    </div>
  )
}
