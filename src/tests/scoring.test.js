import { describe, it, expect } from 'vitest'
import { calcXP, isDayComplete, isMvdComplete, calcStreak, calcPackStreak, calcPackCompletionRates, isHabitScheduled } from '../utils/scoring'

const makeHabit = (id, opts = {}) => ({
  id, name: `habit-${id}`, pack: 'builder', xp: 10, schedule: 'both',
  keystone: false, mvd: false, active: true, order: 1,
  ...opts,
})

describe('calcXP', () => {
  it('returns 0 when nothing completed', () => {
    const habits = [makeHabit('1'), makeHabit('2')]
    const result = calcXP(habits, [])
    expect(result.xpEarned).toBe(0)
    expect(result.xpBase).toBe(0)
    expect(result.habitsComplete).toBe(0)
    expect(result.habitsTotal).toBe(2)
  })

  it('calculates base XP without keystone bonus', () => {
    const habits = [makeHabit('1'), makeHabit('2')]
    const result = calcXP(habits, ['1'])
    expect(result.xpEarned).toBe(10)
    expect(result.xpBase).toBe(10)
    expect(result.keystoneBonus).toBe(false)
  })

  it('applies 1.5x multiplier when all keystones complete', () => {
    const habits = [
      makeHabit('1', { keystone: true }),
      makeHabit('2', { keystone: true }),
      makeHabit('3'),
    ]
    const result = calcXP(habits, ['1', '2', '3'])
    expect(result.xpEarned).toBe(45) // 30 * 1.5
    expect(result.keystoneBonus).toBe(true)
  })

  it('does not apply bonus when only some keystones complete', () => {
    const habits = [
      makeHabit('1', { keystone: true }),
      makeHabit('2', { keystone: true }),
      makeHabit('3'),
    ]
    const result = calcXP(habits, ['1', '3'])
    expect(result.xpEarned).toBe(20)
    expect(result.keystoneBonus).toBe(false)
  })

  it('handles empty habits array', () => {
    const result = calcXP([], [])
    expect(result.xpEarned).toBe(0)
    expect(result.habitsTotal).toBe(0)
  })
})

describe('isDayComplete', () => {
  it('returns false for null log', () => {
    expect(isDayComplete(null)).toBe(false)
  })

  it('returns false when xpPossible is 0', () => {
    expect(isDayComplete({ xpEarned: 0, xpPossible: 0 })).toBe(false)
  })

  it('returns true when ratio >= 0.7', () => {
    expect(isDayComplete({ xpEarned: 70, xpPossible: 100 })).toBe(true)
    expect(isDayComplete({ xpEarned: 100, xpPossible: 100 })).toBe(true)
  })

  it('returns false when ratio < 0.7', () => {
    expect(isDayComplete({ xpEarned: 69, xpPossible: 100 })).toBe(false)
  })
})

describe('isMvdComplete', () => {
  it('returns true when all MVD habits completed', () => {
    const habits = [
      makeHabit('1', { mvd: true }),
      makeHabit('2', { mvd: true }),
      makeHabit('3'),
    ]
    expect(isMvdComplete(habits, ['1', '2'])).toBe(true)
  })

  it('returns false when some MVD habits incomplete', () => {
    const habits = [
      makeHabit('1', { mvd: true }),
      makeHabit('2', { mvd: true }),
    ]
    expect(isMvdComplete(habits, ['1'])).toBe(false)
  })

  it('returns false when no MVD habits exist', () => {
    const habits = [makeHabit('1'), makeHabit('2')]
    expect(isMvdComplete(habits, ['1', '2'])).toBe(false)
  })
})

describe('calcStreak', () => {
  it('uses 1 buffer with empty dayLogs (yesterday buffered)', () => {
    // Empty logs: today skipped (i=0), yesterday buffered (1 buffer), then break
    expect(calcStreak({}, '2026-01-15')).toBe(1)
  })

  it('counts consecutive complete days plus trailing buffer', () => {
    // 3 complete days + 1 buffer for the gap after = 4
    const logs = {
      '2026-01-15': { xpEarned: 80, xpPossible: 100, mvdComplete: false },
      '2026-01-14': { xpEarned: 75, xpPossible: 100, mvdComplete: false },
      '2026-01-13': { xpEarned: 90, xpPossible: 100, mvdComplete: false },
    }
    expect(calcStreak(logs, '2026-01-15')).toBe(4)
  })

  it('counts MVD-complete days as streak', () => {
    // MVD day + complete day + buffer = 3
    const logs = {
      '2026-01-15': { xpEarned: 50, xpPossible: 100, mvdComplete: true },
      '2026-01-14': { xpEarned: 80, xpPossible: 100, mvdComplete: false },
    }
    expect(calcStreak(logs, '2026-01-15')).toBe(3)
  })

  it('allows buffer skips (1 per 7 days, capped at 3)', () => {
    const logs = {
      '2026-01-15': { xpEarned: 80, xpPossible: 100, mvdComplete: false },
      '2026-01-14': { xpEarned: 10, xpPossible: 100, mvdComplete: false }, // fail but buffered
      '2026-01-13': { xpEarned: 80, xpPossible: 100, mvdComplete: false },
    }
    expect(calcStreak(logs, '2026-01-15')).toBe(3) // includes buffer for failed day
  })

  it('skips today when no log exists, counts from yesterday', () => {
    // Today skipped (i=0), yesterday complete, then buffer = 2
    const logs = {
      '2026-01-14': { xpEarned: 80, xpPossible: 100, mvdComplete: false },
    }
    expect(calcStreak(logs, '2026-01-15')).toBe(2)
  })

  it('breaks streak when buffer is exhausted', () => {
    // Day 15: complete (streak=1), Day 14: fail (buffered, streak=2),
    // Day 13: fail, maxBuffers=1, already used -> break
    const logs = {
      '2026-01-15': { xpEarned: 80, xpPossible: 100, mvdComplete: false },
      '2026-01-14': { xpEarned: 10, xpPossible: 100, mvdComplete: false },
      '2026-01-13': { xpEarned: 10, xpPossible: 100, mvdComplete: false },
    }
    expect(calcStreak(logs, '2026-01-15')).toBe(2)
  })
})

describe('isHabitScheduled', () => {
  it('"both" matches any template', () => {
    expect(isHabitScheduled({ schedule: 'both' }, 'workday')).toBe(true)
    expect(isHabitScheduled({ schedule: 'both' }, 'offday')).toBe(true)
    expect(isHabitScheduled({ schedule: 'both' }, 'sunday')).toBe(true)
  })

  it('sunday includes offday habits', () => {
    expect(isHabitScheduled({ schedule: 'offday' }, 'sunday')).toBe(true)
  })

  it('workday does not match offday', () => {
    expect(isHabitScheduled({ schedule: 'workday' }, 'offday')).toBe(false)
  })
})

describe('calcPackStreak', () => {
  it('returns 0 when no logs exist', () => {
    const habits = [makeHabit('1', { pack: 'builder', schedule: 'both' })]
    expect(calcPackStreak({}, habits, 'builder', '2026-01-15')).toBe(0)
  })

  it('counts consecutive days where all pack habits are complete', () => {
    const habits = [
      makeHabit('1', { pack: 'builder', schedule: 'both' }),
      makeHabit('2', { pack: 'body', schedule: 'both' }),
    ]
    const logs = {
      '2026-01-15': { template: 'workday', completed: ['1', '2'] },
      '2026-01-14': { template: 'workday', completed: ['1', '2'] },
      '2026-01-13': { template: 'workday', completed: ['2'] }, // builder incomplete
    }
    expect(calcPackStreak(logs, habits, 'builder', '2026-01-15')).toBe(2)
  })
})

describe('calcPackCompletionRates', () => {
  it('returns empty for no data', () => {
    const result = calcPackCompletionRates({}, [], '2026-01-15')
    expect(result.daysAnalyzed).toBe(0)
    expect(result.average).toBe(0)
  })

  it('calculates rates from 7-day window', () => {
    const habits = [
      makeHabit('1', { pack: 'builder', schedule: 'both' }),
      makeHabit('2', { pack: 'body', schedule: 'both' }),
    ]
    const logs = {
      '2026-01-14': { template: 'workday', completed: ['1', '2'] },
      '2026-01-13': { template: 'workday', completed: ['1'] },
    }
    const result = calcPackCompletionRates(logs, habits, '2026-01-15')
    expect(result.daysAnalyzed).toBe(2)
    expect(result.rates.builder).toBe(1) // 2/2
    expect(result.rates.body).toBe(0.5) // 1/2
  })
})
