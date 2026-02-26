import { PACKS, PACK_ORDER } from '../../data/packs'

export default function CategoryManager() {
  return (
    <div>
      <span className="rs-gold text-sm font-bold block mb-2">Categories</span>
      <div className="space-y-1.5">
        {PACK_ORDER.map(packKey => (
          <div key={packKey} className="flex items-center gap-2 px-2 py-1.5 border border-rs-border/30 rounded bg-rs-bg/30">
            <span className="text-base">{PACKS[packKey].emoji}</span>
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
