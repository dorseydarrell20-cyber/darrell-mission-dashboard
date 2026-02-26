import { Panel } from '../shared/Panel'

export default function VisionBoardPage() {
  return (
    <Panel title="Vision Board" icon="&#128302;">
      <div className="text-center py-12 text-rs-text-dim">
        <div className="text-4xl mb-3">&#128302;</div>
        <div className="font-['MedievalSharp'] text-xl rs-gold mb-2">Coming in Phase 4</div>
        <div className="text-xs max-w-md mx-auto">
          Mood board with embeds, uploads, daily surfacing,
          and progress bridging across categories.
        </div>
      </div>
    </Panel>
  )
}
