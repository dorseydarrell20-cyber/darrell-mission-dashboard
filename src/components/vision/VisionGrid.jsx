import VisionCard from './VisionCard'
import RSIcon from '../shared/RSIcon'

export default function VisionGrid({ items, onClickItem, onEditItem, onDeleteItem }) {
  if (items.length === 0) {
    return (
      <div className="text-center py-12 text-rs-text-dim">
        <RSIcon name="gem" size={32} className="mx-auto mb-2 text-rs-gold/40" />
        <div className="text-sm font-['MedievalSharp'] text-rs-gold/60">No vision items yet</div>
        <div className="text-[10px] mt-1">Add images, videos, or quotes that inspire you</div>
      </div>
    )
  }

  const sorted = [...items].sort((a, b) => a.sortOrder - b.sortOrder)

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      {sorted.map(item => (
        <VisionCard
          key={item.id}
          item={item}
          onClick={onClickItem}
          onEdit={onEditItem}
          onDelete={onDeleteItem}
        />
      ))}
    </div>
  )
}
