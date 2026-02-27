import { useState, useEffect, useCallback, useRef } from 'react'
import { toDateStr } from '../utils/dates'
import { loadAIBriefingCache, saveAIBriefingCache } from '../utils/storage'

const MAX_REGENERATIONS = 3
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL

export function useAIBriefing() {
  const [today] = useState(() => toDateStr())
  const [dailyBriefing, setDailyBriefing] = useState(null)
  const [weeklyBriefing, setWeeklyBriefing] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [regenerationsLeft, setRegenerationsLeft] = useState(MAX_REGENERATIONS)
  const regenerationsRef = useRef(regenerationsLeft)
  regenerationsRef.current = regenerationsLeft

  const fetchBriefing = useCallback(async (force = false) => {
    if (!SUPABASE_URL) {
      setError('Supabase not configured')
      setLoading(false)
      return
    }

    // Check cache first (unless forcing)
    if (!force) {
      const cached = loadAIBriefingCache()
      if (cached && cached.date === today && cached.daily) {
        setDailyBriefing(cached.daily)
        setWeeklyBriefing(cached.weekly || null)
        setRegenerationsLeft(cached.regenerationsLeft ?? MAX_REGENERATIONS)
        setLoading(false)
        return
      }
    }

    setLoading(true)
    setError(null)

    try {
      const res = await fetch(`${SUPABASE_URL}/functions/v1/ai-daily-briefing`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ force }),
      })

      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}))
        throw new Error(errBody.error || `HTTP ${res.status}`)
      }

      const data = await res.json()
      setDailyBriefing(data.daily || data.briefing || null)
      setWeeklyBriefing(data.weekly || null)

      // Read from ref to avoid stale closure; regenerationsLeft is excluded
      // from deps to prevent infinite re-creation of fetchBriefing
      const regsLeft = force
        ? Math.max(0, regenerationsRef.current - 1)
        : regenerationsRef.current

      setRegenerationsLeft(regsLeft)

      saveAIBriefingCache({
        date: today,
        daily: data.daily || data.briefing || null,
        weekly: data.weekly || null,
        regenerationsLeft: regsLeft,
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
    // regenerationsLeft intentionally excluded — read via regenerationsRef
    // to avoid infinite loop (fetchBriefing changes -> effect re-runs -> fetches again)
  }, [today])

  useEffect(() => {
    fetchBriefing()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const regenerate = useCallback(() => {
    if (regenerationsLeft > 0) {
      fetchBriefing(true)
    }
  }, [fetchBriefing, regenerationsLeft])

  return { dailyBriefing, weeklyBriefing, loading, error, regenerate, regenerationsLeft }
}
