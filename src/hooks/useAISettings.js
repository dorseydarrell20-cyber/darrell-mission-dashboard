import { useState, useCallback, useEffect } from 'react'
import { loadAISettings, saveAISettings } from '../utils/storage'

const DEFAULTS = {
  questMasterIntensity: 'themed',
  rebalancingMode: 'suggest',
  reflectionTime: '21:00',
  aiDailyLimit: 20,
}

export function useAISettings() {
  const [settings, setSettings] = useState(() => ({
    ...DEFAULTS,
    ...loadAISettings(),
  }))
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    saveAISettings(settings)
  }, [settings])

  const updateSettings = useCallback((partial) => {
    setSettings(prev => {
      const next = { ...prev, ...partial }
      return next
    })
  }, [])

  return { settings, updateSettings, loading }
}
