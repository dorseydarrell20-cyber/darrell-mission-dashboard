import { useState, useEffect, useCallback } from 'react'
import { toDateStr } from '../utils/dates'
import { loadReflection, saveReflection as saveReflectionStorage } from '../utils/storage'
import { supabase } from '../lib/supabase'
import { DEFAULT_USER_ID } from './useSupabase'

export function useReflection() {
  const [today] = useState(() => toDateStr())
  const [reflection, setReflection] = useState(() => loadReflection(today))
  const [loading, setLoading] = useState(false)

  const hasReflectedToday = !!(reflection && reflection.reflectedAt)

  // Fetch from Supabase on mount
  useEffect(() => {
    if (!supabase) return
    ;(async () => {
      try {
        const { data } = await supabase
          .from('day_logs')
          .select('rating, notes_well, notes_improve, reflected_at')
          .eq('user_id', DEFAULT_USER_ID)
          .eq('log_date', today)
          .maybeSingle()

        if (data && data.reflected_at) {
          const r = {
            rating: data.rating,
            notesWell: data.notes_well,
            notesImprove: data.notes_improve,
            reflectedAt: data.reflected_at,
          }
          setReflection(r)
          saveReflectionStorage(today, r)
        }
      } catch {
        // Fall back to localStorage
      }
    })()
  }, [today])

  const saveReflectionData = useCallback(async ({ rating, notesWell, notesImprove }) => {
    setLoading(true)
    const now = new Date().toISOString()
    const r = { rating, notesWell, notesImprove, reflectedAt: now }

    // Save to localStorage immediately
    saveReflectionStorage(today, r)
    setReflection(r)

    // Sync to Supabase
    if (supabase) {
      try {
        await supabase
          .from('day_logs')
          .upsert({
            user_id: DEFAULT_USER_ID,
            log_date: today,
            rating,
            notes_well: notesWell || null,
            notes_improve: notesImprove || null,
            reflected_at: now,
          }, { onConflict: 'user_id,log_date' })
      } catch {
        // localStorage is already saved
      }
    }
    setLoading(false)
  }, [today])

  return { reflection, hasReflectedToday, saveReflection: saveReflectionData, loading }
}
