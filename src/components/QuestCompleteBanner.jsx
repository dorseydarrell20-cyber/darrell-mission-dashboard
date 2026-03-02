import { useEffect, useRef } from 'react'

export default function QuestCompleteBanner({ show, message, onDismiss }) {
  const btnRef = useRef(null)

  useEffect(() => {
    if (show && btnRef.current) btnRef.current.focus()
  }, [show])

  useEffect(() => {
    if (!show) return
    const onKey = (e) => { if (e.key === 'Escape') onDismiss() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [show, onDismiss])

  if (!show) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onDismiss} role="dialog" aria-modal="true" aria-label="Quest complete">
      <div className="rs-quest-complete-banner rs-panel p-0" onClick={e => e.stopPropagation()}>
        <div className="px-8 py-6 text-center">
          <div className="rs-quest-complete-text font-['MedievalSharp'] text-3xl text-rs-gold-bright mb-2">
            QUEST COMPLETE
          </div>
          <div className="rs-divider" />
          <p className="text-sm text-rs-parchment mt-3">{message}</p>
          <button ref={btnRef} onClick={onDismiss} className="rs-btn mt-4">Dismiss</button>
        </div>
      </div>
    </div>
  )
}
