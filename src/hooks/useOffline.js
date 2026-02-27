import { useState, useEffect } from 'react'
import { isOnline, addOnlineListener } from '../lib/offline'

export function useOffline() {
  const [online, setOnline] = useState(isOnline)

  useEffect(() => {
    return addOnlineListener(setOnline)
  }, [])

  return { online, offline: !online }
}
