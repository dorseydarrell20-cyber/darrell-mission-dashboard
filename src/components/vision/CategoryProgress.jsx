import { PACKS, PACK_ORDER } from '../../data/packs'
import RSIcon from '../shared/RSIcon'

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
            <RSIcon
              name={pack.icon}
              size={16}
              className="mx-auto mb-0.5"
              style={{ color: `var(--color-${pack.color})` }}
            />
            <div className="text-[9px] text-rs-text-dim uppercase tracking-wider mb-1">
              {pack.name}
            </div>
            <div className="h-1.5 rounded-sm overflow-hidden bg-rs-bg border border-rs-stone/40">
              <div
                className="h-full rounded-sm transition-all duration-500"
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
