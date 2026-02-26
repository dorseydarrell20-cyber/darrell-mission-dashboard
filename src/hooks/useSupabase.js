import { useState, useCallback } from 'react'
import { supabase } from '../lib/supabase'

const DEFAULT_USER_ID = '00000000-0000-0000-0000-000000000001'

export { DEFAULT_USER_ID }

export function useSupabase(table) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const query = useCallback(async (builder) => {
    if (!supabase) return { data: null, error: new Error('Supabase not configured') }
    setLoading(true)
    setError(null)
    try {
      const result = await builder(supabase.from(table))
      if (result.error) setError(result.error.message)
      return result
    } catch (err) {
      setError(err.message)
      return { data: null, error: err }
    } finally {
      setLoading(false)
    }
  }, [table])

  const upsert = useCallback(async (data) => {
    if (!supabase) return { data: null, error: new Error('Supabase not configured') }
    setLoading(true)
    setError(null)
    try {
      const result = await supabase.from(table).upsert(data).select()
      if (result.error) setError(result.error.message)
      return result
    } catch (err) {
      setError(err.message)
      return { data: null, error: err }
    } finally {
      setLoading(false)
    }
  }, [table])

  return { query, upsert, loading, error }
}
