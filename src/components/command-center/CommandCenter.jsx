import { Suspense, useState } from 'react'
import { useDayLog } from '../../hooks/useDayLog'
import { useHabits } from '../../hooks/useHabits'
import { useReflection } from '../../hooks/useReflection'
import PageSkeleton from '../shared/PageSkeleton'
import VisionMoment from './VisionMoment'
import EnergyCheckIn from './EnergyCheckIn'
import AIInsight from './AIInsight'
import SchedulePreview from './SchedulePreview'
import DailyTracker from '../daily-tracker/DailyTracker'
import ActiveGoals from './ActiveGoals'
import ReflectionModal from './ReflectionModal'

export default function CommandCenter() {
  const { habits } = useHabits()
  const { log, setEnergyLevel } = useDayLog(habits)
  const { hasReflectedToday, saveReflection } = useReflection()
  const [showReflection, setShowReflection] = useState(false)

  const isEvening = new Date().getHours() >= 18

  return (
    <div className="space-y-3">
      <Suspense fallback={<PageSkeleton />}>
        <VisionMoment />
      </Suspense>

      <EnergyCheckIn energyLevel={log.energyLevel} onEnergyLevel={setEnergyLevel} />

      <Suspense fallback={<PageSkeleton />}>
        <AIInsight />
      </Suspense>

      {isEvening && (
        <div className="flex justify-center">
          {hasReflectedToday ? (
            <span className="text-[9px] text-rs-text-dim">Reflected {'\u2713'}</span>
          ) : (
            <button
              onClick={() => setShowReflection(true)}
              className="rs-btn text-[9px] px-3 py-1"
            >
              Reflect on your day
            </button>
          )}
        </div>
      )}

      <Suspense fallback={<PageSkeleton />}>
        <SchedulePreview />
      </Suspense>

      <DailyTracker />

      <Suspense fallback={<PageSkeleton />}>
        <ActiveGoals />
      </Suspense>

      {showReflection && (
        <ReflectionModal
          onClose={() => setShowReflection(false)}
          onSave={saveReflection}
        />
      )}
    </div>
  )
}
