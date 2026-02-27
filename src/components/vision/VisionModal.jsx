import { useEffect, useCallback } from 'react'
import { PACKS } from '../../data/packs'
import { getEmbedUrl } from '../../utils/visionHelpers'
import RSIcon from '../shared/RSIcon'

export default function VisionModal({ item, items, onClose, onNavigate }) {
  const currentIndex = item ? items.findIndex(i => i.id === item.id) : -1

  const navigateBy = useCallback((direction) => {
    const nextIndex = currentIndex + direction
    if (nextIndex >= 0 && nextIndex < items.length) {
      onNavigate(items[nextIndex])
    }
  }, [currentIndex, items, onNavigate])

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Escape') onClose()
    if (e.key === 'ArrowLeft') navigateBy(-1)
    if (e.key === 'ArrowRight') navigateBy(1)
  }, [onClose, navigateBy])

  useEffect(() => {
    document.addEventListener('keydown', handleKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [handleKeyDown])

  if (!item) return null

  const pack = item.category ? PACKS[item.category] : null
  const embedUrl = item.mediaType === 'video_url' ? getEmbedUrl(item.url) : null
  const isExternalVideo = item.mediaType === 'video_url' && !embedUrl

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/80" />

      {/* Content */}
      <div
        className="relative max-w-4xl w-full max-h-[90vh] overflow-y-auto
                   rs-panel-stone"
        onClick={e => e.stopPropagation()}
      >
        {/* Close button */}
        <button
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded bg-rs-bg/80
                     border border-rs-border text-rs-text-dim hover:text-rs-gold
                     flex items-center justify-center transition-colors"
          onClick={onClose}
        >
          <RSIcon name="x" size={16} />
        </button>

        {/* Media display */}
        <div className="relative">
          {item.mediaType === 'image_url' && (
            <img
              src={item.url}
              alt={item.title || 'Vision item'}
              className="w-full max-h-[60vh] object-contain bg-black"
            />
          )}

          {item.mediaType === 'video_url' && embedUrl && embedUrl.startsWith('https://') && (
            <div className="relative w-full" style={{ paddingBottom: '56.25%' }}>
              <iframe
                src={embedUrl}
                title={item.title || 'Video'}
                className="absolute inset-0 w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                sandbox="allow-scripts allow-same-origin allow-presentation"
              />
            </div>
          )}

          {isExternalVideo && (
            <div className="py-12 text-center bg-rs-bg">
              <RSIcon name="video" size={32} className="mx-auto mb-3 text-rs-text-dim" />
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rs-btn inline-flex items-center gap-1"
              >
                Open Video <RSIcon name="external-link" size={12} />
              </a>
            </div>
          )}

          {item.mediaType === 'quote' && (
            <div className="py-16 px-8 text-center relative">
              <span className="absolute top-4 left-6 text-6xl rs-gold font-['MedievalSharp'] leading-none select-none opacity-20">
                &#8220;
              </span>
              <p className="text-xl sm:text-2xl text-rs-parchment italic font-['MedievalSharp'] leading-relaxed relative z-10 max-w-2xl mx-auto">
                {item.url || item.title}
              </p>
              <span className="absolute bottom-4 right-6 text-6xl rs-gold font-['MedievalSharp'] leading-none select-none opacity-20">
                &#8221;
              </span>
            </div>
          )}

          {item.mediaType === 'file' && (
            <div className="py-12 text-center bg-rs-bg">
              <RSIcon name="file-text" size={40} className="mx-auto mb-2 text-rs-text-dim" />
              <div className="text-sm text-rs-text-dim">{item.title || item.url || 'File'}</div>
            </div>
          )}
        </div>

        {/* Info bar */}
        <div className="p-4 space-y-2 border-t border-rs-border/40">
          {item.title && (
            <h3 className="text-sm font-bold rs-gold">{item.title}</h3>
          )}

          {item.caption && (
            <p className="text-xs text-rs-parchment-dark">{item.caption}</p>
          )}

          <div className="flex items-center gap-2 flex-wrap">
            {pack && (
              <span
                className="text-[9px] px-2 py-0.5 rounded border flex items-center gap-1"
                style={{
                  borderColor: `var(--color-${pack.color})`,
                  color: `var(--color-${pack.color})`,
                  backgroundColor: `color-mix(in srgb, var(--color-${pack.color}) 10%, transparent)`,
                }}
              >
                <RSIcon name={pack.icon} size={10} /> {pack.name}
              </span>
            )}

            {item.tags?.map(tag => (
              <span key={tag} className="text-[9px] px-1.5 py-0.5 rounded bg-rs-bg border border-rs-border/40 text-rs-text-dim">
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Navigation arrows */}
        {items.length > 1 && (
          <>
            {currentIndex > 0 && (
              <button
                className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded
                           bg-rs-bg/80 border border-rs-border text-rs-text-dim
                           hover:text-rs-gold flex items-center justify-center transition-colors"
                onClick={() => navigateBy(-1)}
              >
                <RSIcon name="chevron-left" size={18} />
              </button>
            )}
            {currentIndex < items.length - 1 && (
              <button
                className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded
                           bg-rs-bg/80 border border-rs-border text-rs-text-dim
                           hover:text-rs-gold flex items-center justify-center transition-colors"
                onClick={() => navigateBy(1)}
              >
                <RSIcon name="chevron-right" size={18} />
              </button>
            )}
          </>
        )}
      </div>
    </div>
  )
}
