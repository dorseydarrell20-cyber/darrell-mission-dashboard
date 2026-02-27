import { useState } from 'react'
import { Panel } from '../shared/Panel'
import RSIcon from '../shared/RSIcon'
import { useVisionBoard } from '../../hooks/useVisionBoard'
import { PACKS, PACK_ORDER } from '../../data/packs'
import CategoryProgress from './CategoryProgress'
import VisionGrid from './VisionGrid'
import VisionItemForm from './VisionItemForm'
import VisionModal from './VisionModal'

const FILTER_ALL = 'all'

export default function VisionBoardPage() {
  const { items, addItem, updateItem, deleteItem } = useVisionBoard()
  const [filter, setFilter] = useState(FILTER_ALL)
  const [showForm, setShowForm] = useState(false)
  const [editingItem, setEditingItem] = useState(null)
  const [modalItem, setModalItem] = useState(null)

  const filteredItems = filter === FILTER_ALL
    ? items
    : items.filter(i => i.category === filter)

  function handleSave(data) {
    if (editingItem) {
      updateItem(editingItem.id, data)
    } else {
      addItem(data)
    }
    setShowForm(false)
    setEditingItem(null)
  }

  function handleEdit(item) {
    setEditingItem(item)
    setShowForm(true)
  }

  function handleDelete(item) {
    deleteItem(item.id)
  }

  function handleCancel() {
    setShowForm(false)
    setEditingItem(null)
  }

  return (
    <div className="space-y-3">
      <Panel title="Collection Log" icon="gem">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-xs text-rs-text-dim">
              {items.length} item{items.length !== 1 ? 's' : ''}
            </div>
            <button
              className="rs-btn text-[10px] flex items-center gap-1"
              onClick={() => { setEditingItem(null); setShowForm(true) }}
            >
              <RSIcon name="plus" size={12} /> Add Item
            </button>
          </div>

          {filter === FILTER_ALL && items.length > 0 && (
            <CategoryProgress items={items} />
          )}

          <div className="flex flex-wrap gap-1">
            <button
              className={`rs-btn text-[9px] px-2 py-1 cursor-pointer ${
                filter === FILTER_ALL ? 'border-rs-gold text-rs-gold-bright' : ''
              }`}
              onClick={() => setFilter(FILTER_ALL)}
            >
              All
            </button>
            {PACK_ORDER.map(slug => {
              const pack = PACKS[slug]
              const count = items.filter(i => i.category === slug).length
              return (
                <button
                  key={slug}
                  className={`rs-btn text-[9px] px-2 py-1 cursor-pointer flex items-center gap-1 ${
                    filter === slug ? 'border-rs-gold text-rs-gold-bright' : ''
                  }`}
                  onClick={() => setFilter(slug)}
                  style={filter === slug ? { borderColor: `var(--color-${pack.color})` } : {}}
                >
                  <RSIcon name={pack.icon} size={10} style={{ color: `var(--color-${pack.color})` }} />
                  {pack.name} {count > 0 && <span className="opacity-50">({count})</span>}
                </button>
              )
            })}
            {items.some(i => !i.category) && (
              <button
                className={`rs-btn text-[9px] px-2 py-1 cursor-pointer ${
                  filter === 'uncategorized' ? 'border-rs-gold text-rs-gold-bright' : ''
                }`}
                onClick={() => setFilter('uncategorized')}
              >
                Uncategorized
              </button>
            )}
          </div>
        </div>
      </Panel>

      {showForm && (
        <Panel title={editingItem ? 'Edit Item' : 'New Vision Item'} icon="pencil">
          <VisionItemForm item={editingItem} onSave={handleSave} onCancel={handleCancel} />
        </Panel>
      )}

      <Panel>
        {items.length === 0 && !showForm ? (
          <div className="text-center py-8">
            <RSIcon name="image" size={32} className="mx-auto mb-2 text-rs-gold/30" />
            <div className="text-sm text-rs-text-dim mb-1">No vision items yet</div>
            <div className="text-xs text-rs-text-dim">Add images, videos, or quotes to build your vision board</div>
          </div>
        ) : (
          <VisionGrid
            items={filter === 'uncategorized' ? items.filter(i => !i.category) : filteredItems}
            onClickItem={setModalItem}
            onEditItem={handleEdit}
            onDeleteItem={handleDelete}
          />
        )}
      </Panel>

      {modalItem && (
        <VisionModal
          item={modalItem}
          items={filter === 'uncategorized' ? items.filter(i => !i.category) : filteredItems}
          onClose={() => setModalItem(null)}
          onNavigate={setModalItem}
        />
      )}
    </div>
  )
}
