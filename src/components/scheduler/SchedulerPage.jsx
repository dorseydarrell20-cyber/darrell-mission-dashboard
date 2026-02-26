import { Panel } from '../shared/Panel'

export default function SchedulerPage() {
  return (
    <Panel title="Smart Scheduler" icon="&#128197;">
      <div className="text-center py-12 text-rs-text-dim">
        <div className="text-4xl mb-3">&#128197;</div>
        <div className="font-['MedievalSharp'] text-xl rs-gold mb-2">Coming in Phase 2</div>
        <div className="text-xs max-w-md mx-auto">
          Energy-optimized scheduling with drag-and-drop task management,
          time blocks, and Notion integration.
        </div>
      </div>
    </Panel>
  )
}
