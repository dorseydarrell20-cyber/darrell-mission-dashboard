import { PACKS, PACK_ORDER } from '../../data/packs'
import RSIcon from '../shared/RSIcon'

export default function CategoryManager() {
  return (
    <div>
      <span className="rs-gold text-sm font-bold block mb-2 font-['MedievalSharp']">Categories</span>
      <div className="space-y-1.5">
        {PACK_ORDER.map(packKey => (
          <div key={packKey} className="flex items-center gap-2 px-2 py-1.5 border border-rs-stone/40 rounded-sm bg-rs-bg/30">
            <RSIcon
              name={PACKS[packKey].icon}
              size={16}
              style={{ color: `var(--color-${PACKS[packKey].color})` }}
            />
            <span className="text-xs text-rs-parchment-dark flex-1">{PACKS[packKey].name}</span>
            <span className="text-[9px] text-rs-text-dim">{packKey}</span>
          </div>
        ))}
      </div>
      <div className="text-[9px] text-rs-text-dim mt-2">
        Custom categories will be editable in a future update
      </div>
    </div>
  )
}
