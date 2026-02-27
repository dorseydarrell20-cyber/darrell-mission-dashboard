import { useState, useEffect, useCallback } from 'react'
import { DEFAULT_TIME_BLOCKS } from '../data/timeBlocks'
import { loadTimeBlocks, saveTimeBlocks } from '../utils/storage'
import { supabase } from '../lib/supabase'
import { DEFAULT_USER_ID } from './useSupabase'

function generateId() {
  return crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + '-' + Math.random().toString(36).slice(2, 9)
}

function initBlocks() {
  const cached = loadTimeBlocks()
  if (cached && cached.length > 0) return cached
  return DEFAULT_TIME_BLOCKS.map((b, i) => ({ ...b, id: generateId(), sortOrder: i }))
}

export function useTimeBlocks() {
  const [timeBlocks, setTimeBlocks] = useState(initBlocks)

  // Persist to localStorage on change
  useEffect(() => {
    saveTimeBlocks(timeBlocks)
  }, [timeBlocks])

  // Fetch from Supabase on mount
  useEffect(() => {
    if (!supabase) return
    ;(async () => {
      try {
        const { data, error } = await supabase
          .from('time_blocks')
          .select('*')
          .eq('user_id', DEFAULT_USER_ID)
          .order('start_time')

        if (error || !data || data.length === 0) return

        const mapped = data.map(b => ({
          id: b.id,
          dayOfWeek: b.day_of_week,
          startTime: b.start_time?.slice(0, 5),
          endTime: b.end_time?.slice(0, 5),
          blockType: b.block_type,
          energyRequired: b.energy_required,
          label: b.label,
          sortOrder: 0,
        }))
        setTimeBlocks(mapped)
      } catch {
        // Fall back to localStorage
      }
    })()
  }, [])

  const addBlock = useCallback((block) => {
    const newBlock = { ...block, id: generateId() }
    setTimeBlocks(prev => [...prev, newBlock].sort((a, b) => a.startTime.localeCompare(b.startTime)))
    return newBlock
  }, [])

  const updateBlock = useCallback((id, updates) => {
    setTimeBlocks(prev =>
      prev.map(b => b.id === id ? { ...b, ...updates } : b)
        .sort((a, b) => a.startTime.localeCompare(b.startTime))
    )
  }, [])

  const deleteBlock = useCallback((id) => {
    setTimeBlocks(prev => prev.filter(b => b.id !== id))
  }, [])

  const resetToDefaults = useCallback(() => {
    const defaults = DEFAULT_TIME_BLOCKS.map((b, i) => ({ ...b, id: generateId(), sortOrder: i }))
    setTimeBlocks(defaults)
  }, [])

  return { timeBlocks, addBlock, updateBlock, deleteBlock, resetToDefaults }
}
