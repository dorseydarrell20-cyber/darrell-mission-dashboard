import { useState } from 'react'
import { PACKS, PACK_ORDER } from '../../data/packs'
import { isYouTube, getYouTubeThumbnail, getMediaTypeFromUrl } from '../../utils/visionHelpers'
import RSIcon from '../shared/RSIcon'

const MEDIA_TYPES = [
  { value: 'image_url', label: 'Image URL' },
  { value: 'video_url', label: 'Video URL' },
  { value: 'quote', label: 'Quote' },
  { value: 'file', label: 'Upload' },
]

export default function VisionItemForm({ item, onSave, onCancel }) {
  const isEdit = !!item

  const [mediaType, setMediaType] = useState(item?.mediaType || 'image_url')
  const [url, setUrl] = useState(item?.url || '')
  const [title, setTitle] = useState(item?.title || '')
  const [caption, setCaption] = useState(item?.caption || '')
  const [category, setCategory] = useState(item?.category || '')
  const [tagsStr, setTagsStr] = useState((item?.tags || []).join(', '))

  // Auto-detect media type from URL on change (no effect needed)
  function handleUrlChange(newUrl) {
    setUrl(newUrl)
    if (newUrl && mediaType !== 'quote' && mediaType !== 'file') {
      const detected = getMediaTypeFromUrl(newUrl)
      if (detected !== 'quote') setMediaType(detected)
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    const tags = tagsStr.split(',').map(t => t.trim()).filter(Boolean)
    onSave({
      mediaType,
      url: mediaType === 'file' ? '' : url,
      title,
      caption,
      category: category || null,
      tags,
    })
  }

  const ytThumb = mediaType === 'video_url' && isYouTube(url) ? getYouTubeThumbnail(url) : null

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      {/* Media type tabs */}
      <div className="flex flex-wrap gap-1">
        {MEDIA_TYPES.map(mt => (
          <button
            key={mt.value}
            type="button"
            className={`rs-btn text-[10px] px-3 py-1.5 ${
              mediaType === mt.value ? 'border-rs-gold text-rs-gold-bright' : ''
            }`}
            onClick={() => setMediaType(mt.value)}
          >
            {mt.label}
          </button>
        ))}
      </div>

      {/* URL input (for image_url, video_url) */}
      {(mediaType === 'image_url' || mediaType === 'video_url') && (
        <div>
          <label className="text-[10px] text-rs-text-dim uppercase tracking-wider block mb-1">
            URL
          </label>
          <input
            type="url"
            value={url}
            onChange={e => handleUrlChange(e.target.value)}
            placeholder={mediaType === 'video_url' ? 'https://youtube.com/watch?v=...' : 'https://example.com/image.jpg'}
            className="rs-input w-full text-xs"
            required
          />
        </div>
      )}

      {/* Text area for quotes */}
      {mediaType === 'quote' && (
        <div>
          <label className="text-[10px] text-rs-text-dim uppercase tracking-wider block mb-1">
            Quote Text
          </label>
          <textarea
            value={url}
            onChange={e => setUrl(e.target.value)}
            placeholder="Enter your quote or affirmation..."
            className="rs-input w-full text-xs min-h-[80px] resize-y"
            rows={3}
            required
          />
        </div>
      )}

      {/* File upload (not yet available) */}
      {mediaType === 'file' && (
        <div className="opacity-50">
          <label className="text-[10px] text-rs-text-dim uppercase tracking-wider block mb-1">
            File Upload
          </label>
          <div className="rs-input w-full text-xs text-rs-text-dim py-4 text-center">
            Not yet available. Use Image URL or Video URL for now.
          </div>
        </div>
      )}

      {/* Title */}
      <div>
        <label className="text-[10px] text-rs-text-dim uppercase tracking-wider block mb-1">
          Title
        </label>
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Title (optional)"
          className="rs-input w-full text-xs"
        />
      </div>

      {/* Caption */}
      <div>
        <label className="text-[10px] text-rs-text-dim uppercase tracking-wider block mb-1">
          Caption
        </label>
        <input
          type="text"
          value={caption}
          onChange={e => setCaption(e.target.value)}
          placeholder="Caption (optional)"
          className="rs-input w-full text-xs"
        />
      </div>

      {/* Category */}
      <div>
        <label className="text-[10px] text-rs-text-dim uppercase tracking-wider block mb-1">
          Category
        </label>
        <select
          value={category}
          onChange={e => setCategory(e.target.value)}
          className="rs-select w-full"
        >
          <option value="">None</option>
          {PACK_ORDER.map(slug => (
            <option key={slug} value={slug}>
              {PACKS[slug].name}
            </option>
          ))}
        </select>
      </div>

      {/* Tags */}
      <div>
        <label className="text-[10px] text-rs-text-dim uppercase tracking-wider block mb-1">
          Tags (comma-separated)
        </label>
        <input
          type="text"
          value={tagsStr}
          onChange={e => setTagsStr(e.target.value)}
          placeholder="motivation, goals, fitness"
          className="rs-input w-full text-xs"
        />
      </div>

      {/* Preview */}
      {url && mediaType !== 'file' && (
        <div>
          <div className="text-[10px] text-rs-text-dim uppercase tracking-wider mb-1">Preview</div>
          <div className="rounded border border-rs-border/40 overflow-hidden bg-rs-bg">
            {mediaType === 'image_url' && (
              <img
                src={url}
                alt="Preview"
                className="w-full max-h-48 object-cover"
                onError={e => { e.target.onerror = null; e.target.style.display = 'none'; e.target.parentElement.insertAdjacentHTML('beforeend', '<div class="py-6 text-center text-rs-text-dim text-xs">Image could not be loaded</div>') }}
              />
            )}
            {mediaType === 'video_url' && ytThumb && (
              <img src={ytThumb} alt="Video preview" className="w-full max-h-48 object-cover" />
            )}
            {mediaType === 'video_url' && !ytThumb && (
              <div className="py-6 text-center text-rs-text-dim text-xs">
                Video preview not available -- will link out
              </div>
            )}
            {mediaType === 'quote' && (
              <div className="p-4 text-center">
                <p className="text-sm text-rs-parchment italic font-['MedievalSharp']">
                  &#8220;{url}&#8221;
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2 pt-1">
        <button type="submit" className="rs-btn flex-1">
          {isEdit ? 'Update' : 'Add Item'}
        </button>
        <button type="button" className="rs-btn" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}
