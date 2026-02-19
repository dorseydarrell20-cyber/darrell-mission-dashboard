export default function QuestCompleteBanner({ show, message, onDismiss }) {
  if (!show) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onDismiss}>
      <div className="rs-quest-complete-banner rs-panel p-0" onClick={e => e.stopPropagation()}>
        <div className="px-8 py-6 text-center">
          <div className="rs-quest-complete-text font-['MedievalSharp'] text-3xl text-rs-gold-bright mb-2">
            QUEST COMPLETE
          </div>
          <div className="rs-divider" />
          <p className="text-sm text-rs-parchment mt-3">{message}</p>
          <button onClick={onDismiss} className="rs-btn mt-4">Dismiss</button>
        </div>
      </div>
    </div>
  )
}
