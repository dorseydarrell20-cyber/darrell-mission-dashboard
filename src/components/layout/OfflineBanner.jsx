import { useOffline } from '../../hooks/useOffline'

export default function OfflineBanner() {
  const { offline } = useOffline()

  if (!offline) return null

  return (
    <div className="mx-2 px-4 py-2 bg-amber-900/40 border border-amber-700/50 text-amber-300 text-xs text-center rounded-sm">
      You are offline. Quest Log is in read-only mode.
    </div>
  )
}
