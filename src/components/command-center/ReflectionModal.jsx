import { useState } from 'react'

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
        className="bg-rs-panel border border-rs-border rounded max-w-sm w-full p-4"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-['MedievalSharp'] rs-gold text-base">Daily Reflection</h2>
          <button onClick={onClose} className="text-rs-text-dim hover:text-rs-parchment text-lg leading-none">
            {'\u00D7'}
          </button>
        </div>

        {/* Star Rating */}
        <div className="mb-4">
          <div className="text-xs text-rs-parchment-dark mb-2">How was your day?</div>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map(star => (
              <button
                key={star}
                onClick={() => setRating(star)}
                className={`text-2xl transition-colors ${
                  star <= rating ? 'text-rs-gold' : 'text-rs-border/50 hover:text-rs-border'
                }`}
              >
                {star <= rating ? '\u2605' : '\u2606'}
              </button>
            ))}
          </div>
        </div>

        {/* What went well */}
        <div className="mb-3">
          <label className="text-xs text-rs-parchment-dark block mb-1">What went well?</label>
          <textarea
            value={notesWell}
            onChange={e => setNotesWell(e.target.value)}
            rows={3}
            className="w-full text-xs bg-rs-bg border border-rs-border/30 rounded px-2 py-1.5 text-rs-parchment placeholder:text-rs-text-dim/50 resize-none focus:outline-none focus:border-rs-gold/50"
            placeholder="Optional..."
          />
        </div>

        {/* What could improve */}
        <div className="mb-4">
          <label className="text-xs text-rs-parchment-dark block mb-1">What could improve?</label>
          <textarea
            value={notesImprove}
            onChange={e => setNotesImprove(e.target.value)}
            rows={3}
            className="w-full text-xs bg-rs-bg border border-rs-border/30 rounded px-2 py-1.5 text-rs-parchment placeholder:text-rs-text-dim/50 resize-none focus:outline-none focus:border-rs-gold/50"
            placeholder="Optional..."
          />
        </div>

        {/* Save */}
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
