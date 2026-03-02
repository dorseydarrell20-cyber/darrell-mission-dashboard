import { useState, useEffect } from 'react'
import { DEFAULT_HABITS } from '../data/defaultHabits'
import { loadHabits, saveHabits } from '../utils/storage'

export function useHabits() {
  const [habits, setHabits] = useState(() => {
    return loadHabits() || [...DEFAULT_HABITS]
  })

  useEffect(() => {
    saveHabits(habits)
  }, [habits])

  // Sync across tabs
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'dmb-habits' && e.newValue) {
        try { setHabits(JSON.parse(e.newValue)) } catch { /* ignore */ }
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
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
      const pack = prev[idx].pack
      // Find adjacent habit within the same pack
      const packIndices = prev.map((h, i) => h.pack === pack ? i : -1).filter(i => i >= 0)
      const posInPack = packIndices.indexOf(idx)
      const targetPos = direction === 'up' ? posInPack - 1 : posInPack + 1
      if (targetPos < 0 || targetPos >= packIndices.length) return prev
      const target = packIndices[targetPos]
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
