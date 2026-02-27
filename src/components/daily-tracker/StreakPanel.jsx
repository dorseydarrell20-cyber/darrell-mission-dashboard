import { PACKS, PACK_ORDER } from '../../data/packs'
import RSIcon from '../shared/RSIcon'

export default function StreakPanel({ overall, packStreaks }) {
  return (
    <div>
      {/* Overall */}
      <div className="flex items-center gap-2 p-2 border border-rs-stone/40 rounded-sm bg-rs-bg/30 mb-2">
        <RSIcon
          name={overall > 0 ? 'flame' : 'snowflake'}
          size={18}
          className={overall > 0 ? 'text-orange-500 rs-fire' : 'text-rs-text-dim'}
        />
        <span className="text-xs text-rs-parchment-dark flex-1">Overall</span>
        <span className="font-['Press_Start_2P'] text-sm rs-gold">{overall}</span>
      </div>
      {/* Per-pack */}
      <div className="space-y-1">
        {PACK_ORDER.map(pk => {
          const s = packStreaks[pk] || 0
          return (
            <div key={pk} className="flex items-center gap-2 px-2 py-1 text-[11px]">
              <RSIcon
                name={PACKS[pk].icon}
                size={14}
                style={{ color: `var(--color-${PACKS[pk].color})` }}
              />
              <span className="text-rs-text-dim flex-1">{PACKS[pk].name}</span>
              <span className={`font-['Press_Start_2P'] text-[9px] ${s > 0 ? 'rs-gold' : 'text-rs-text-dim'}`}>{s}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
