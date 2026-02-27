/**
 * Vision Board utility functions
 */

const YOUTUBE_REGEX = /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
const VIMEO_REGEX = /vimeo\.com\/(\d+)/
const IMAGE_EXT_REGEX = /\.(jpe?g|png|gif|webp)(\?.*)?$/i

/**
 * Check if a URL is a YouTube link
 */
export function isYouTube(url) {
  if (!url) return false
  return YOUTUBE_REGEX.test(url)
}

/**
 * Extract YouTube video ID from a URL
 */
function getYouTubeId(url) {
  const match = url.match(YOUTUBE_REGEX)
  return match ? match[1] : null
}

/**
 * Convert YouTube URL to embeddable iframe URL.
 * For TikTok/Instagram, returns null (use link-out instead).
 */
export function getEmbedUrl(url) {
  if (!url) return null

  const ytId = getYouTubeId(url)
  if (ytId) return `https://www.youtube-nocookie.com/embed/${ytId}`

  const vimeoMatch = url.match(VIMEO_REGEX)
  if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}`

  // TikTok, Instagram, etc. -- no embed, link out instead
  if (/tiktok\.com|instagram\.com/.test(url)) return null

  return null
}

/**
 * Get YouTube thumbnail URL from a YouTube video URL
 */
export function getYouTubeThumbnail(url) {
  const id = getYouTubeId(url)
  if (!id) return null
  return `https://img.youtube.com/vi/${id}/mqdefault.jpg`
}

/**
 * Auto-detect media type from URL
 * - YouTube/Vimeo -> 'video_url'
 * - Image extensions -> 'image_url'
 * - Otherwise -> 'quote' (fallback)
 */
export function getMediaTypeFromUrl(url) {
  if (!url) return 'quote'
  if (YOUTUBE_REGEX.test(url) || VIMEO_REGEX.test(url)) return 'video_url'
  if (IMAGE_EXT_REGEX.test(url)) return 'image_url'
  return 'quote'
}
