import { useState, useEffect, useCallback, useRef } from 'react'
import { loadNotionConfig, saveNotionConfig, loadNotionTasks, saveNotionTasks } from '../utils/storage'

const DEFAULT_CONFIG = {
  databaseId: '',
  pollInterval: 300000, // 5 minutes
  enabled: false,
  supabaseUrl: 'https://pzxmcdfquuggaobvfbey.supabase.co',
}

const NOTION_DB_ID_RE = /^[a-f0-9]{32}$/

export function isValidNotionDatabaseId(id) {
  if (!id) return false
  return NOTION_DB_ID_RE.test(id.replace(/-/g, ''))
}

export function useNotionSync() {
  const [config, setConfig] = useState(() => {
    const saved = loadNotionConfig()
    return saved ? { ...DEFAULT_CONFIG, ...saved } : { ...DEFAULT_CONFIG }
  })

  const [notionData, setNotionData] = useState(() => {
    const saved = loadNotionTasks()
    // Clear persisted error on fresh load — will be re-set if sync fails
    return saved ? { ...saved, error: null } : { tasks: [], syncedAt: null, error: null }
  })

  const [syncing, setSyncing] = useState(false)
  const intervalRef = useRef(null)
  const abortRef = useRef(null)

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
    if (!isValidNotionDatabaseId(config.databaseId)) {
      setNotionData(prev => ({ ...prev, error: 'Invalid database ID format (expected 32-char hex)' }))
      return
    }

    // Cancel any in-flight request to prevent race conditions
    if (abortRef.current) abortRef.current.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setSyncing(true)
    try {
      const res = await fetch(`${config.supabaseUrl}/functions/v1/notion-sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ database_id: config.databaseId }),
        signal: controller.signal,
      })

      if (!res.ok) {
        const errData = await res.json().catch(() => ({ error: `HTTP ${res.status}` }))
        throw new Error(errData.error || errData.details || `HTTP ${res.status}`)
      }

      const data = await res.json()
      setNotionData({ tasks: data.tasks, syncedAt: data.syncedAt, error: null })
    } catch (err) {
      if (err.name === 'AbortError') return // Silently ignore cancelled requests
      setNotionData(prev => ({ ...prev, error: err.message }))
    } finally {
      if (!controller.signal.aborted) setSyncing(false)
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
      // Abort in-flight request and reset syncing state on unmount/config change
      if (abortRef.current) {
        abortRef.current.abort()
        abortRef.current = null
      }
      setSyncing(false)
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

