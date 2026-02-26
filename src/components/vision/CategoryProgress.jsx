import { PACKS, PACK_ORDER } from '../../data/packs'

export default function CategoryProgress({ items }) {
  const countByCategory = {}
  for (const slug of PACK_ORDER) countByCategory[slug] = 0
  let uncategorized = 0

  for (const item of items) {
    if (item.category && countByCategory[item.category] !== undefined) {
      countByCategory[item.category]++
    } else {
      uncategorized++
    }
  }

  const maxCount = Math.max(1, ...Object.values(countByCategory), uncategorized)

  return (
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
      {PACK_ORDER.map(slug => {
        const pack = PACKS[slug]
        const count = countByCategory[slug]
        const pct = Math.round((count / maxCount) * 100)
        const dimmed = count === 0

        return (
          <div
            key={slug}
            className={`text-center transition-opacity ${dimmed ? 'opacity-40' : 'opacity-100'}`}
          >
            <div className="text-base mb-0.5">{pack.emoji}</div>
            <div className="text-[9px] text-rs-text-dim uppercase tracking-wider mb-1">
              {pack.name}
            </div>
            <div className="h-1.5 rounded-full overflow-hidden bg-rs-bg border border-rs-border/40">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${pct}%`,
                  backgroundColor: `var(--color-${pack.color})`,
                }}
              />
            </div>
            <div className="text-[8px] text-rs-text-dim mt-0.5">{count}</div>
          </div>
        )
      })}
    </div>
  )
}
