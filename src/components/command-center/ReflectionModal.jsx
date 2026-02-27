import { useState } from 'react'
import RSIcon from '../shared/RSIcon'

export default function ReflectionModal({ onClose, onSave }) {
  const [rating, setRating] = useState(0)
  const [notesWell, setNotesWell] = useState('')
  const [notesImprove, setNotesImprove] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    if (rating === 0) return
    setSaving(true)
    await onSave({ rating, notesWell, notesImprove })
    setSaving(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="rs-panel-stone rs-parchment-bg max-w-sm w-full p-4"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-['MedievalSharp'] rs-gold text-base flex items-center gap-2">
            <RSIcon name="book" size={16} className="text-rs-gold" />
            Daily Reflection
          </h2>
          <button onClick={onClose} className="text-rs-text-dim hover:text-rs-parchment transition-colors">
            <RSIcon name="x" size={16} />
          </button>
        </div>

        <div className="mb-4">
          <div className="text-xs text-rs-parchment-dark mb-2">How was your day?</div>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map(star => (
              <button
                key={star}
                onClick={() => setRating(star)}
                className={`transition-colors cursor-pointer ${
                  star <= rating ? 'text-rs-gold' : 'text-rs-stone hover:text-rs-border'
                }`}
              >
                <RSIcon name="star" size={24} />
              </button>
            ))}
          </div>
        </div>

        <div className="mb-3">
          <label className="text-xs text-rs-parchment-dark block mb-1">What went well?</label>
          <textarea
            value={notesWell}
            onChange={e => setNotesWell(e.target.value)}
            rows={3}
            className="rs-input w-full text-xs resize-none"
            placeholder="Optional..."
          />
        </div>

        <div className="mb-4">
          <label className="text-xs text-rs-parchment-dark block mb-1">What could improve?</label>
          <textarea
            value={notesImprove}
            onChange={e => setNotesImprove(e.target.value)}
            rows={3}
            className="rs-input w-full text-xs resize-none"
            placeholder="Optional..."
          />
        </div>

        <button
          onClick={handleSave}
          disabled={rating === 0 || saving}
          className="rs-btn w-full text-xs py-2 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {saving ? 'Saving...' : 'Save Reflection'}
        </button>
      </div>
    </div>
  )
}
