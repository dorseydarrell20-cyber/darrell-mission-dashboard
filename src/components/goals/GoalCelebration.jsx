import QuestCompleteBanner from '../shared/QuestCompleteBanner'

/**
 * GoalCelebration -- delegates to QuestCompleteBanner with correct tier mapping
 *
 * celebration.type:
 *   'daily'  -> subtle banner (tier='daily')
 *   'medium' -> banner animation (tier='medium')
 *   'epic'   -> full-screen "BOSS DEFEATED" (tier='epic')
 */
export default function GoalCelebration({ celebration, onDismiss }) {
  if (!celebration) return null

  return (
    <QuestCompleteBanner
      show={true}
      message={celebration.message}
      onDismiss={onDismiss}
      tier={celebration.type}
    />
  )
}
