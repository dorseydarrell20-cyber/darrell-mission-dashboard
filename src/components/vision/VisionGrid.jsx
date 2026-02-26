import VisionCard from './VisionCard'

export default function VisionGrid({ items, onClickItem, onEditItem, onDeleteItem }) {
  if (items.length === 0) {
    return (
      <div className="text-center py-12 text-rs-text-dim">
        <div className="text-3xl mb-2">&#128302;</div>
        <div className="text-sm">No vision items yet</div>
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
