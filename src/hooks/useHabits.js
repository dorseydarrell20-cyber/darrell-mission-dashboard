import { useState, useEffect } from 'react'
import { DEFAULT_HABITS } from '../data/defaultHabits'
import { loadHabits, saveHabits } from '../utils/storage'
import { supabase } from '../lib/supabase'
import { DEFAULT_USER_ID } from './useSupabase'

export function useHabits() {
  const [habits, setHabits] = useState(() => {
    return loadHabits() || [...DEFAULT_HABITS]
  })

  useEffect(() => {
    saveHabits(habits)
  }, [habits])

  // Fetch from Supabase on mount
  useEffect(() => {
    if (!supabase) return
    ;(async () => {
      try {
        const { data, error } = await supabase
          .from('habits')
          .select('*, categories(slug)')
          .eq('user_id', DEFAULT_USER_ID)
          .eq('is_active', true)
          .order('sort_order')

        if (error || !data || data.length === 0) return

        const mapped = data.map(h => ({
          id: h.id,
          name: h.name,
          pack: h.categories?.slug || 'systems',
          xp: h.xp,
          schedule: h.schedule,
          keystone: h.is_keystone,
          mvd: h.is_mvd,
          active: h.is_active,
          order: h.sort_order,
          source: h.source,
          notionId: h.notion_id,
          notionUrl: h.notion_url,
        }))
        setHabits(mapped)
      } catch {
        // Silently fall back to localStorage
      }
    })()
  }, [])

  function addHabit(habit) {
    setHabits(prev => [...prev, { ...habit, id: String(Date.now()), order: prev.length + 1 }])
  }

  function updateHabit(id, updates) {
    setHabits(prev => prev.map(h => h.id === id ? { ...h, ...updates } : h))
  }

  function deleteHabit(id) {
    setHabits(prev => prev.filter(h => h.id !== id))
  }

  function reorderHabit(id, direction) {
    setHabits(prev => {
      const idx = prev.findIndex(h => h.id === id)
      if (idx < 0) return prev
      const target = direction === 'up' ? idx - 1 : idx + 1
      if (target < 0 || target >= prev.length) return prev
      const next = [...prev]
      ;[next[idx], next[target]] = [next[target], next[idx]]
      return next.map((h, i) => ({ ...h, order: i + 1 }))
    })
  }

  function resetHabits() {
    const fresh = [...DEFAULT_HABITS]
    setHabits(fresh)
  }

  return { habits, addHabit, updateHabit, deleteHabit, reorderHabit, resetHabits, setHabits }
}
