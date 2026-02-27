import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { DEFAULT_USER_ID } from './useSupabase'
import { loadSavedInsights, saveSavedInsights } from '../utils/storage'

export function useSavedInsights() {
  // Use localStorage cache as initial value so UI renders immediately
  const [insights, setInsights] = useState(() => loadSavedInsights())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (supabase) {
      supabase
        .from('ai_saved_insights')
        .select('*')
        .eq('user_id', DEFAULT_USER_ID)
        .order('created_at', { ascending: false })
        .then(({ data }) => {
          if (data) {
            setInsights(data)
            saveSavedInsights(data)
          }
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const saveInsight = useCallback(async ({ simType, question, response }) => {
    const newInsight = {
      id: crypto.randomUUID(),
      user_id: DEFAULT_USER_ID,
      sim_type: simType || 'general',
      question,
      response,
      created_at: new Date().toISOString(),
    }

    setInsights(prev => {
      const next = [newInsight, ...prev]
      saveSavedInsights(next)
      return next
    })

    if (supabase) {
      const { data } = await supabase
        .from('ai_saved_insights')
        .insert(newInsight)
        .select()
        .single()
      if (data) {
        setInsights(prev => {
          const next = prev.map(i => i.id === newInsight.id ? data : i)
          saveSavedInsights(next)
          return next
        })
      }
    }
  }, [])

  const deleteInsight = useCallback(async (id) => {
    setInsights(prev => {
      const next = prev.filter(i => i.id !== id)
      saveSavedInsights(next)
      return next
    })

    if (supabase) {
      await supabase
        .from('ai_saved_insights')
        .delete()
        .eq('id', id)
        .eq('user_id', DEFAULT_USER_ID)
    }
  }, [])

  return { insights, saveInsight, deleteInsight, loading }
}
