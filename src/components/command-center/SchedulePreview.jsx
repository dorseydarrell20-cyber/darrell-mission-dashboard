import { Panel } from '../shared/Panel'

export default function SchedulePreview() {
  return (
    <Panel title="Today's Schedule" icon="&#128197;">
      <div className="text-center py-3 text-rs-text-dim text-xs">
        <div className="text-lg mb-1">&#128197;</div>
        <div>Smart Scheduler coming soon</div>
        <div className="text-[9px] mt-1">Your energy-optimized timeline will appear here</div>
      </div>
    </Panel>
  )
}
