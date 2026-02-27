export default function QuestCompleteBanner({ show, message, onDismiss, tier = 'daily' }) {
  if (!show) return null

  const isEpic = tier === 'epic'
  const isMedium = tier === 'medium'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60" onClick={onDismiss}>
      <div className={`rs-quest-complete-banner rs-panel-stone rs-parchment-bg p-0 ${isEpic ? 'scale-110' : ''}`} onClick={e => e.stopPropagation()}>
        <div className="px-8 py-6 text-center">
          <div className={`rs-quest-complete-text font-['MedievalSharp'] mb-2 ${
            isEpic ? 'text-4xl' : isMedium ? 'text-3xl' : 'text-2xl'
          } text-rs-gold-bright`}>
            {isEpic ? 'BOSS DEFEATED' : 'QUEST COMPLETE'}
          </div>
          <div className="rs-divider" />
          <p className="text-sm text-rs-parchment mt-3">{message}</p>
          <button onClick={onDismiss} className="rs-btn mt-4">Dismiss</button>
        </div>
      </div>
    </div>
  )
}
