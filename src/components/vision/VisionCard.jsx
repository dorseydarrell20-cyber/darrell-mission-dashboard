import { PACKS } from '../../data/packs'
import { isYouTube, getYouTubeThumbnail } from '../../utils/visionHelpers'

export default function VisionCard({ item, onClick, onEdit, onDelete }) {
  const pack = item.category ? PACKS[item.category] : null
  const borderColor = pack ? `var(--color-${pack.color})` : 'var(--color-rs-border)'

  const isQuote = item.mediaType === 'quote'
  const isImage = item.mediaType === 'image_url'
  const isVideo = item.mediaType === 'video_url'
  const isFile = item.mediaType === 'file'

  const ytThumb = isVideo && isYouTube(item.url) ? getYouTubeThumbnail(item.url) : null

  return (
    <div
      className="group relative rounded overflow-hidden cursor-pointer
                 bg-rs-panel border-2 border-rs-border
                 shadow-md hover:shadow-lg hover:shadow-rs-gold/10
                 transition-all duration-200"
      style={{ borderLeftColor: borderColor, borderLeftWidth: '3px' }}
      onClick={() => onClick?.(item)}
    >
      {/* Image / Video thumbnail */}
      {isImage && (
        <div className="aspect-[4/3] overflow-hidden bg-rs-bg">
          <img
            src={item.url}
            alt={item.title || 'Vision item'}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>
      )}

      {isVideo && (
        <div className="aspect-[4/3] overflow-hidden bg-rs-bg relative">
          {ytThumb ? (
            <img
              src={ytThumb}
              alt={item.title || 'Video'}
              className="w-full h-full object-cover"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-rs-bg">
              <span className="text-3xl">&#9654;&#65039;</span>
            </div>
          )}
          {/* Play button overlay */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-10 h-10 rounded-full bg-black/60 flex items-center justify-center
                            border border-rs-gold/40 group-hover:bg-black/80 transition-colors">
              <span className="text-rs-gold text-sm ml-0.5">&#9654;</span>
            </div>
          </div>
        </div>
      )}

      {/* Quote */}
      {isQuote && (
        <div className="aspect-square flex items-center justify-center p-4 bg-rs-panel relative">
          <span className="absolute top-2 left-3 text-3xl rs-gold/20 font-['MedievalSharp'] leading-none select-none opacity-20">
            &#8220;
          </span>
          <p className="text-sm text-rs-parchment italic font-['MedievalSharp'] text-center leading-relaxed line-clamp-5 relative z-10">
            {item.url || item.title || 'Untitled quote'}
          </p>
          <span className="absolute bottom-2 right-3 text-3xl rs-gold/20 font-['MedievalSharp'] leading-none select-none opacity-20">
            &#8221;
          </span>
        </div>
      )}

      {/* File */}
      {isFile && (
        <div className="aspect-[4/3] flex flex-col items-center justify-center p-4 bg-rs-bg gap-2">
          <span className="text-3xl">&#128196;</span>
          <span className="text-[10px] text-rs-text-dim truncate max-w-full">
            {item.title || item.url || 'File'}
          </span>
        </div>
      )}

      {/* Title overlay */}
      {item.title && !isQuote && (
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2 pt-6">
          <div className="text-[11px] text-rs-parchment font-semibold truncate">{item.title}</div>
        </div>
      )}

      {/* Caption on hover */}
      {item.caption && (
        <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100
                        transition-opacity duration-200 flex items-end p-3">
          <p className="text-[10px] text-rs-parchment-dark line-clamp-3">{item.caption}</p>
        </div>
      )}

      {/* Surface count badge */}
      {item.surfaceCount > 0 && (
        <div className="absolute top-1.5 right-1.5 bg-rs-bg/80 border border-rs-border/50
                        text-[8px] text-rs-text-dim px-1.5 py-0.5 rounded">
          {item.surfaceCount}x
        </div>
      )}

      {/* Edit/Delete on hover */}
      <div className="absolute top-1.5 left-1.5 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          className="w-6 h-6 rounded bg-rs-bg/80 border border-rs-border/50
                     text-rs-text-dim text-xs hover:text-rs-gold hover:border-rs-gold/50
                     flex items-center justify-center transition-colors"
          onClick={(e) => { e.stopPropagation(); onEdit?.(item) }}
          title="Edit"
        >
          &#9998;
        </button>
        <button
          className="w-6 h-6 rounded bg-rs-bg/80 border border-rs-border/50
                     text-rs-text-dim text-xs hover:text-rs-red hover:border-rs-red/50
                     flex items-center justify-center transition-colors"
          onClick={(e) => { e.stopPropagation(); onDelete?.(item) }}
          title="Delete"
        >
          &#10005;
        </button>
      </div>
    </div>
  )
}
