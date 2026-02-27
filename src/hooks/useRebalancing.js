import { useState, useEffect, useCallback, useMemo } from 'react'
import { toDateStr } from '../utils/dates'
import { loadDayLogs, loadHabits } from '../utils/storage'
import { useAISettings } from './useAISettings'

export function useRebalancing() {
  const { settings } = useAISettings()
  const mode = settings.rebalancingMode
  const [suggestions, setSuggestions] = useState([])

  const imbalanceReport = useMemo(() => {
    const dayLogs = loadDayLogs()
    const habits = loadHabits() || []
    const habitMap = {}
    for (const h of habits) {
      habitMap[h.id] = h
    }
    const today = new Date()
    const categoryXp = {}

    // Look at last 7 days
    for (let i = 0; i < 7; i++) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      const dateStr = toDateStr(d)
      const log = dayLogs[dateStr]
      if (!log) continue

      // Aggregate XP by category (pack) from completions
      const xpEarned = log.xpEarned || 0
      const completed = log.completed || []
      if (completed.length > 0) {
        const perHabit = xpEarned / completed.length
        for (const habitId of completed) {
          const habit = habitMap[habitId]
          const cat = habit?.pack || 'general'
          categoryXp[cat] = (categoryXp[cat] || 0) + perHabit
        }
      }
    }

    const totalXp = Object.values(categoryXp).reduce((s, v) => s + v, 0)
    if (totalXp === 0) return []

    return Object.entries(categoryXp).map(([category, xp]) => {
      const percentOfTotal = Math.round((xp / totalXp) * 100)
      let status = 'balanced'
      if (percentOfTotal > 40) status = 'strong'
      else if (percentOfTotal < 10) status = 'weak'
      return { category, xp: Math.round(xp), percentOfTotal, status }
    }).sort((a, b) => b.xp - a.xp)
  }, [])

  const getSuggestions = useCallback(() => {
    if (mode !== 'auto') return []
    // Auto mode: suggest promoting weak categories
    const weak = imbalanceReport.filter(r => r.status === 'weak')
    return weak.map(r => ({
      id: `rebal-${r.category}`,
      type: 'promote',
      category: r.category,
      message: `Consider adding more ${r.category} tasks to balance your growth`,
    }))
  }, [mode, imbalanceReport])

  useEffect(() => {
    if (mode === 'auto') {
      setSuggestions(getSuggestions())
    } else {
      setSuggestions([])
    }
  }, [mode, getSuggestions])

  const undoSuggestion = useCallback((id) => {
    setSuggestions(prev => prev.filter(s => s.id !== id))
  }, [])

  return { mode, imbalanceReport, suggestions, undoSuggestion }
}
