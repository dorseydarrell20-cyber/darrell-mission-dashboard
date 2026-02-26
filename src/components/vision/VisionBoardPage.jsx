import { useState } from 'react'
import { Panel } from '../shared/Panel'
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
      {/* Header */}
      <Panel title="Vision Board" icon="&#128302;">
        <div className="space-y-3">
          {/* Top bar: add button */}
          <div className="flex items-center justify-between">
            <div className="text-xs text-rs-text-dim">
              {items.length} item{items.length !== 1 ? 's' : ''}
            </div>
            <button
              className="rs-btn text-[10px]"
              onClick={() => { setEditingItem(null); setShowForm(true) }}
            >
              + Add Item
            </button>
          </div>

          {/* Category progress (shown when All filter) */}
          {filter === FILTER_ALL && items.length > 0 && (
            <CategoryProgress items={items} />
          )}

          {/* Filter tabs */}
          <div className="flex flex-wrap gap-1">
            <button
              className={`rs-btn text-[9px] px-2 py-1 ${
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
                  className={`rs-btn text-[9px] px-2 py-1 ${
                    filter === slug ? 'border-rs-gold text-rs-gold-bright' : ''
                  }`}
                  onClick={() => setFilter(slug)}
                  style={filter === slug ? { borderColor: `var(--color-${pack.color})` } : {}}
                >
                  {pack.emoji} {pack.name} {count > 0 && <span className="opacity-50">({count})</span>}
                </button>
              )
            })}
            {/* Uncategorized filter */}
            {items.some(i => !i.category) && (
              <button
                className={`rs-btn text-[9px] px-2 py-1 ${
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

      {/* Add/Edit Form */}
      {showForm && (
        <Panel title={editingItem ? 'Edit Item' : 'New Vision Item'} icon="&#9998;">
          <VisionItemForm
            item={editingItem}
            onSave={handleSave}
            onCancel={handleCancel}
          />
        </Panel>
      )}

      {/* Grid */}
      <Panel>
        <VisionGrid
          items={filter === 'uncategorized' ? items.filter(i => !i.category) : filteredItems}
          onClickItem={setModalItem}
          onEditItem={handleEdit}
          onDeleteItem={handleDelete}
        />
      </Panel>

      {/* Modal */}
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
