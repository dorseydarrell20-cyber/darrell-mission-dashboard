import { useState, useEffect, useCallback, useRef } from 'react'
import { loadNotionConfig, saveNotionConfig, loadNotionTasks, saveNotionTasks } from '../utils/storage'

const DEFAULT_CONFIG = {
  databaseId: '',
  pollInterval: 300000, // 5 minutes
  enabled: false,
  supabaseUrl: 'https://pzxmcdfquuggaobvfbey.supabase.co',
}

export function useNotionSync() {
  const [config, setConfig] = useState(() => {
    const saved = loadNotionConfig()
    return saved ? { ...DEFAULT_CONFIG, ...saved } : { ...DEFAULT_CONFIG }
  })

  const [notionData, setNotionData] = useState(() => {
    const saved = loadNotionTasks()
    return saved || { tasks: [], syncedAt: null, error: null }
  })

  const [syncing, setSyncing] = useState(false)
  const intervalRef = useRef(null)

  // Persist config
  useEffect(() => {
    saveNotionConfig(config)
  }, [config])

  // Persist notion data
  useEffect(() => {
    saveNotionTasks(notionData)
  }, [notionData])

  const fetchNotionTasks = useCallback(async () => {
    if (!config.databaseId || !config.supabaseUrl) return

    setSyncing(true)
    try {
      const res = await fetch(`${config.supabaseUrl}/functions/v1/notion-sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ database_id: config.databaseId }),
      })

      if (!res.ok) {
        const errData = await res.json().catch(() => ({ error: `HTTP ${res.status}` }))
        throw new Error(errData.error || errData.details || `HTTP ${res.status}`)
      }

      const data = await res.json()
      setNotionData({ tasks: data.tasks, syncedAt: data.syncedAt, error: null })
    } catch (err) {
      setNotionData(prev => ({ ...prev, error: err.message }))
    } finally {
      setSyncing(false)
    }
  }, [config.databaseId, config.supabaseUrl])

  // Polling
  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }

    if (config.enabled && config.databaseId) {
      // Initial fetch
      fetchNotionTasks()
      // Set up polling
      intervalRef.current = setInterval(fetchNotionTasks, config.pollInterval)
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }
  }, [config.enabled, config.databaseId, config.pollInterval, fetchNotionTasks])

  const updateConfig = useCallback((updates) => {
    setConfig(prev => ({ ...prev, ...updates }))
  }, [])

  return {
    config,
    updateConfig,
    notionTasks: notionData.tasks,
    syncedAt: notionData.syncedAt,
    syncError: notionData.error,
    syncing,
    syncNow: fetchNotionTasks,
  }
}
