import { PACK_ORDER } from '../data/packs'
import { toDateStr } from './dates'

export function calcXP(todayHabits, completedIds) {
  let base = 0
  const keystones = todayHabits.filter(h => h.keystone)
  const allKeystonesDone = keystones.length > 0 && keystones.every(h => completedIds.includes(h.id))

  for (const h of todayHabits) {
    if (completedIds.includes(h.id)) {
      base += h.xp
    }
  }

  const multiplier = allKeystonesDone ? 1.5 : 1
  return {
    xpEarned: Math.round(base * multiplier),
    xpBase: base,
    xpPossible: Math.round(todayHabits.reduce((sum, h) => sum + h.xp, 0) * (allKeystonesDone ? 1.5 : 1)),
    xpPossibleMax: Math.round(todayHabits.reduce((sum, h) => sum + h.xp, 0) * 1.5),
    keystoneBonus: allKeystonesDone,
    habitsComplete: completedIds.filter(id => todayHabits.some(h => h.id === id)).length,
    habitsTotal: todayHabits.length,
  }
}

export function isDayComplete(dayLog) {
  if (!dayLog || dayLog.xpPossible === 0) return false
  return dayLog.xpEarned / dayLog.xpPossible >= 0.7
}

export function isMvdComplete(todayHabits, completedIds) {
  const mvdHabits = todayHabits.filter(h => h.mvd)
  return mvdHabits.length > 0 && mvdHabits.every(h => completedIds.includes(h.id))
}

export function calcStreak(dayLogs, today) {
  let streak = 0
  let buffersUsed = 0
  const sorted = Object.keys(dayLogs).sort().reverse()

  // Start from today and go backwards
  const d = new Date(today + 'T12:00:00')

  for (let i = 0; i < 365; i++) {
    const dateStr = toDateStr(d)
    const log = dayLogs[dateStr]

    if (log) {
      if (isDayComplete(log)) {
        streak++
      } else if (log.mvdComplete) {
        // MVD preserves streak
        streak++
      } else {
        // Check buffer: max 1 skip per 7 days
        const maxBuffers = Math.min(Math.floor((streak + 1) / 7) + 1, 3)
        if (buffersUsed < maxBuffers) {
          buffersUsed++
          streak++
        } else {
          break
        }
      }
    } else if (i === 0) {
      // Today has no log yet, don't break streak
      // just don't count it
    } else {
      // No log for a past day
      const maxBuffers = Math.min(Math.floor((streak + 1) / 7) + 1, 3)
      if (buffersUsed < maxBuffers) {
        buffersUsed++
        streak++
      } else {
        break
      }
    }

    d.setDate(d.getDate() - 1)
  }

  return streak
}

export function calcPackStreak(dayLogs, habits, pack, today) {
  let streak = 0
  const d = new Date(today + 'T12:00:00')

  for (let i = 0; i < 365; i++) {
    const dateStr = toDateStr(d)
    const log = dayLogs[dateStr]

    if (i === 0 && !log) {
      d.setDate(d.getDate() - 1)
      continue
    }

    if (!log) break

    const packHabits = habits.filter(h =>
      h.pack === pack && h.active && isHabitScheduled(h, log.template)
    )

    if (packHabits.length === 0) {
      // No habits for this pack on this day template, skip
      d.setDate(d.getDate() - 1)
      continue
    }

    const allDone = packHabits.every(h => log.completed.includes(h.id))
    if (allDone) {
      streak++
    } else {
      break
    }

    d.setDate(d.getDate() - 1)
  }

  return streak
}

export function isHabitScheduled(habit, template) {
  if (habit.schedule === 'both') return true
  if (habit.schedule === template) return true
  if (template === 'sunday' && habit.schedule === 'offday') return true
  return false
}

export function calcPackCompletionRates(dayLogs, habits, today) {
  // Collect the last 7 days (excluding today)
  const days = []
  const d = new Date(today + 'T12:00:00')
  d.setDate(d.getDate() - 1)
  for (let i = 0; i < 7; i++) {
    const dateStr = toDateStr(d)
    if (dayLogs[dateStr]) days.push(dateStr)
    d.setDate(d.getDate() - 1)
  }

  const daysAnalyzed = days.length

  if (daysAnalyzed === 0) {
    return { rates: {}, average: 0, weakest: null, lagging: [], reorderedPacks: [...PACK_ORDER], daysAnalyzed: 0 }
  }

  // Tally completed / scheduled per pack
  const packCompleted = {}
  const packScheduled = {}

  for (const dateStr of days) {
    const log = dayLogs[dateStr]
    if (!log) continue
    const template = log.template

    for (const pack of PACK_ORDER) {
      const scheduled = habits.filter(h => h.pack === pack && h.active && isHabitScheduled(h, template))
      if (scheduled.length === 0) continue
      if (!packScheduled[pack]) { packScheduled[pack] = 0; packCompleted[pack] = 0 }
      packScheduled[pack] += scheduled.length
      packCompleted[pack] += scheduled.filter(h => log.completed.includes(h.id)).length
    }
  }

  // Compute rates
  const rates = {}
  let total = 0
  let count = 0
  for (const pack of PACK_ORDER) {
    if (!packScheduled[pack] || packScheduled[pack] === 0) {
      rates[pack] = null
      continue
    }
    rates[pack] = packCompleted[pack] / packScheduled[pack]
    total += rates[pack]
    count++
  }

  const average = count > 0 ? total / count : 0
  const activePacks = PACK_ORDER.filter(p => rates[p] !== null)
  const lagging = activePacks.filter(p => rates[p] < average)

  // Find weakest (lowest rate)
  let weakest = null
  if (lagging.length > 0) {
    weakest = lagging.reduce((a, b) => rates[a] <= rates[b] ? a : b)
  }

  // Reorder: lagging packs first (worst-first), then rest in original order
  const sorted = [...lagging].sort((a, b) => rates[a] - rates[b])
  const rest = PACK_ORDER.filter(p => !lagging.includes(p))
  const reorderedPacks = [...sorted, ...rest]

  return { rates, average, weakest, lagging, reorderedPacks, daysAnalyzed }
}
