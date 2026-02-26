import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Panel } from '../shared/Panel'
import { useVisionBoard } from '../../hooks/useVisionBoard'
import { PACKS } from '../../data/packs'
import { isYouTube, getYouTubeThumbnail } from '../../utils/visionHelpers'

export default function VisionMoment() {
  const { items, surfaceItem, surfacedItem } = useVisionBoard()

  // Surface an item on mount
  useEffect(() => {
    if (items.length > 0 && !surfacedItem) {
      surfaceItem()
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const item = surfacedItem
  const pack = item?.category ? PACKS[item.category] : null

  return (
    <Panel title="Vision" icon="&#128302;">
      {!item ? (
        /* Empty state */
        <div className="text-center py-4">
          <div className="text-lg mb-1">&#128302;</div>
          <div className="text-xs text-rs-parchment-dark mb-1">
            Add your first vision -- what does success look like?
          </div>
          <Link to="/vision" className="rs-btn text-[10px] inline-block mt-1">
            Open Vision Board
          </Link>
        </div>
      ) : (
        /* Surfaced item */
        <div className="flex gap-3 items-start">
          {/* Thumbnail */}
          <div className="w-16 h-16 flex-shrink-0 rounded overflow-hidden bg-rs-bg border border-rs-border/40">
            {item.mediaType === 'image_url' && (
              <img
                src={item.url}
                alt={item.title || ''}
                className="w-full h-full object-cover"
              />
            )}
            {item.mediaType === 'video_url' && isYouTube(item.url) && (
              <img
                src={getYouTubeThumbnail(item.url)}
                alt={item.title || ''}
                className="w-full h-full object-cover"
              />
            )}
            {item.mediaType === 'video_url' && !isYouTube(item.url) && (
              <div className="w-full h-full flex items-center justify-center text-xl">
                &#127909;
              </div>
            )}
            {item.mediaType === 'quote' && (
              <div className="w-full h-full flex items-center justify-center px-1">
                <span className="text-[8px] text-rs-parchment italic font-['MedievalSharp'] line-clamp-3 text-center leading-tight">
                  &#8220;{(item.url || item.title || '').slice(0, 60)}&#8221;
                </span>
              </div>
            )}
            {item.mediaType === 'file' && (
              <div className="w-full h-full flex items-center justify-center text-xl">
                &#128196;
              </div>
            )}
          </div>

          {/* Text */}
          <div className="flex-1 min-w-0">
            {item.title && (
              <div className="text-xs font-semibold rs-gold truncate">{item.title}</div>
            )}
            {item.mediaType === 'quote' && !item.title && (
              <div className="text-[11px] text-rs-parchment italic font-['MedievalSharp'] line-clamp-2">
                {item.url}
              </div>
            )}
            {item.caption && (
              <div className="text-[10px] text-rs-text-dim mt-0.5 line-clamp-1">{item.caption}</div>
            )}
            <div className="flex items-center gap-2 mt-1">
              {pack && (
                <span
                  className="text-[8px] px-1.5 py-0.5 rounded border"
                  style={{
                    borderColor: `var(--color-${pack.color})`,
                    color: `var(--color-${pack.color})`,
                  }}
                >
                  {pack.emoji} {pack.name}
                </span>
              )}
              <Link to="/vision" className="text-[9px] text-rs-gold hover:text-rs-gold-bright transition-colors">
                View Board &#8594;
              </Link>
            </div>
          </div>
        </div>
      )}
    </Panel>
  )
}
