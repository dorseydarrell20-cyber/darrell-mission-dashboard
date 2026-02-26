import { Suspense } from 'react'
import { useDayLog } from '../../hooks/useDayLog'
import { useHabits } from '../../hooks/useHabits'
import PageSkeleton from '../shared/PageSkeleton'
import VisionMoment from './VisionMoment'
import EnergyCheckIn from './EnergyCheckIn'
import AIInsight from './AIInsight'
import SchedulePreview from './SchedulePreview'
import DailyTracker from '../daily-tracker/DailyTracker'
import ActiveGoals from './ActiveGoals'

export default function CommandCenter() {
  const { habits } = useHabits()
  const { log, setEnergyLevel } = useDayLog(habits)

  return (
    <div className="space-y-3">
      <Suspense fallback={<PageSkeleton />}>
        <VisionMoment />
      </Suspense>

      <EnergyCheckIn energyLevel={log.energyLevel} onEnergyLevel={setEnergyLevel} />

      <Suspense fallback={<PageSkeleton />}>
        <AIInsight />
      </Suspense>

      <Suspense fallback={<PageSkeleton />}>
        <SchedulePreview />
      </Suspense>

      <DailyTracker />

      <Suspense fallback={<PageSkeleton />}>
        <ActiveGoals />
      </Suspense>
    </div>
  )
}
