import { useState, useEffect, useCallback } from 'react'
import { toDateStr, getTemplate } from '../utils/dates'
import { calcXP, isMvdComplete } from '../utils/scoring'
import { getHabitsForTemplate } from '../utils/templates'
import { loadDayLogs, saveDayLogs } from '../utils/storage'

export function useDayLog(habits) {
  const [dayLogs, setDayLogs] = useState(() => loadDayLogs())
  const [today, setToday] = useState(() => toDateStr())

  // Refresh `today` when the date changes (e.g. app left open past midnight)
  useEffect(() => {
    const check = () => {
      const now = toDateStr()
      if (now !== today) setToday(now)
    }
    const id = setInterval(check, 60_000)
    return () => clearInterval(id)
  }, [today])

  const template = getTemplate(today)
  const todayHabits = getHabitsForTemplate(habits, template)
  const log = dayLogs[today] || {
    date: today,
    template,
    stateTag: null,
    completed: [],
    xpEarned: 0,
    xpPossible: 0,
    keystoneBonus: false,
    mvdComplete: false,
  }

  useEffect(() => {
    saveDayLogs(dayLogs)
  }, [dayLogs])

  // Sync across tabs
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === 'dmb-dayLogs' && e.newValue) {
        try { setDayLogs(JSON.parse(e.newValue)) } catch { /* ignore */ }
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const toggleHabit = useCallback((habitId, allHabits) => {
    const habitsForXP = allHabits || todayHabits
    setDayLogs(prev => {
      const current = prev[today] || {
        date: today,
        template,
        stateTag: null,
        completed: [],
      }
      const completed = current.completed.includes(habitId)
        ? current.completed.filter(id => id !== habitId)
        : [...current.completed, habitId]

      const xp = calcXP(habitsForXP, completed)
      const mvdComplete = isMvdComplete(habitsForXP, completed)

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

  const setStateTag = useCallback((tag) => {
    setDayLogs(prev => ({
      ...prev,
      [today]: { ...prev[today] || { date: today, template, stateTag: null, completed: [] }, stateTag: tag },
    }))
  }, [today, template])

  return {
    today,
    template,
    todayHabits,
    log,
    dayLogs,
    toggleHabit,
    setStateTag,
    setDayLogs,
  }
}
