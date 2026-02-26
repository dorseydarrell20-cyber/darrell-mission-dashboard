import { PACKS, PACK_ORDER } from '../../data/packs'

export default function StreakPanel({ overall, packStreaks }) {
  return (
    <div>
      {/* Overall */}
      <div className="flex items-center gap-2 p-2 border border-rs-border/30 rounded bg-rs-bg/30 mb-2">
        <span className={`text-lg ${overall > 0 ? 'rs-fire' : ''}`} aria-label={overall > 0 ? 'Active streak' : 'No streak'}>
          {overall > 0 ? '\u{1F525}' : '\u{1F9CA}'}
        </span>
        <span className="text-xs text-rs-parchment-dark flex-1">Overall</span>
        <span className="font-['Press_Start_2P'] text-sm rs-gold">{overall}</span>
      </div>
      {/* Per-pack */}
      <div className="space-y-1">
        {PACK_ORDER.map(pk => {
          const s = packStreaks[pk] || 0
          return (
            <div key={pk} className="flex items-center gap-2 px-2 py-1 text-[11px]">
              <span>{PACKS[pk].emoji}</span>
              <span className="text-rs-text-dim flex-1">{PACKS[pk].name}</span>
              <span className={`font-['Press_Start_2P'] text-[9px] ${s > 0 ? 'rs-gold' : 'text-rs-text-dim'}`}>{s}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
