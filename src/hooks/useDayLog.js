import { useState, useEffect, useCallback, useRef } from 'react'
import { toDateStr, getTemplate } from '../utils/dates'
import { calcXP, isMvdComplete } from '../utils/scoring'
import { getHabitsForTemplate } from '../utils/templates'
import { loadDayLogs, saveDayLogs } from '../utils/storage'
import { supabase } from '../lib/supabase'
import { DEFAULT_USER_ID } from './useSupabase'

export function useDayLog(habits) {
  const [dayLogs, setDayLogs] = useState(() => loadDayLogs())
  const [today] = useState(() => toDateStr())
  const [error, setError] = useState(null)
  const saveTimer = useRef(null)

  const template = getTemplate(today)
  const todayHabits = getHabitsForTemplate(habits, template)
  const log = dayLogs[today] || {
    date: today,
    template,
    energyLevel: null,
    completed: [],
    xpEarned: 0,
    xpPossible: 0,
    keystoneBonus: false,
    mvdComplete: false,
  }

  // Debounced save to localStorage (300ms)
  useEffect(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      saveDayLogs(dayLogs)
    }, 300)
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current)
    }
  }, [dayLogs])

  // Fetch from Supabase on mount, merge with localStorage cache
  useEffect(() => {
    if (!supabase) return
    ;(async () => {
      try {
        const { data, error } = await supabase
          .from('day_logs')
          .select('*')
          .eq('user_id', DEFAULT_USER_ID)
          .order('log_date', { ascending: false })
          .limit(90)

        if (error) {
          setError(error.message || 'Failed to fetch day logs')
          return
        }
        if (!data) return

        // Also fetch completions
        const logIds = data.map(d => d.id)
        const { data: completions } = await supabase
          .from('habit_completions')
          .select('day_log_id, habit_id')
          .in('day_log_id', logIds)

        const completionsByLog = {}
        if (completions) {
          for (const c of completions) {
            if (!completionsByLog[c.day_log_id]) completionsByLog[c.day_log_id] = []
            completionsByLog[c.day_log_id].push(c.habit_id)
          }
        }

        // Merge into dayLogs format
        const merged = { ...dayLogs }
        for (const row of data) {
          const dateStr = row.log_date
          merged[dateStr] = {
            date: dateStr,
            template: row.template,
            energyLevel: row.energy_level,
            completed: completionsByLog[row.id] || merged[dateStr]?.completed || [],
            xpEarned: row.xp_earned,
            xpPossible: row.xp_possible,
            keystoneBonus: row.keystone_bonus,
            mvdComplete: row.mvd_complete,
          }
        }
        setDayLogs(merged)
      } catch (err) {
        setError(err.message || 'Failed to fetch day logs')
      }
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once on mount;
    // dayLogs is read for merging but should not trigger re-fetch
  }, [])

  const toggleHabit = useCallback((habitId) => {
    setDayLogs(prev => {
      const current = prev[today] || {
        date: today,
        template,
        energyLevel: null,
        completed: [],
      }
      const completed = current.completed.includes(habitId)
        ? current.completed.filter(id => id !== habitId)
        : [...current.completed, habitId]

      const xp = calcXP(todayHabits, completed)
      const mvdComplete = isMvdComplete(todayHabits, completed)

      return {
        ...prev,
        [today]: {
          ...current,
          completed,
          xpEarned: xp.xpEarned,
          xpPossible: xp.xpPossible,
          keystoneBonus: xp.keystoneBonus,
          mvdComplete,
        },
      }
    })
  }, [today, template, todayHabits])

  const setEnergyLevel = useCallback((level) => {
    setDayLogs(prev => ({
      ...prev,
      [today]: { ...prev[today] || { date: today, template, energyLevel: null, completed: [] }, energyLevel: level },
    }))
  }, [today, template])

  return {
    today,
    template,
    todayHabits,
    log,
    dayLogs,
    error,
    toggleHabit,
    setEnergyLevel,
    setDayLogs,
  }
}
