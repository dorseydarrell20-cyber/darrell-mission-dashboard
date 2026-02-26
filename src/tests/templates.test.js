import { describe, it, expect } from 'vitest'
import { getHabitsForTemplate, groupByPack } from '../utils/templates'

const makeHabit = (id, opts = {}) => ({
  id, name: `habit-${id}`, pack: 'builder', xp: 10, schedule: 'both',
  keystone: false, mvd: false, active: true, order: parseInt(id),
  ...opts,
})

describe('getHabitsForTemplate', () => {
  it('returns only active habits', () => {
    const habits = [
      makeHabit('1', { active: true }),
      makeHabit('2', { active: false }),
    ]
    const result = getHabitsForTemplate(habits, 'workday')
    expect(result).toHaveLength(1)
    expect(result[0].id).toBe('1')
  })

  it('filters by workday schedule', () => {
    const habits = [
      makeHabit('1', { schedule: 'workday' }),
      makeHabit('2', { schedule: 'offday' }),
      makeHabit('3', { schedule: 'both' }),
    ]
    const result = getHabitsForTemplate(habits, 'workday')
    expect(result).toHaveLength(2)
    expect(result.map(h => h.id)).toEqual(['1', '3'])
  })

  it('includes offday habits on sunday', () => {
    const habits = [
      makeHabit('1', { schedule: 'offday' }),
      makeHabit('2', { schedule: 'workday' }),
      makeHabit('3', { schedule: 'sunday' }),
      makeHabit('4', { schedule: 'both' }),
    ]
    const result = getHabitsForTemplate(habits, 'sunday')
    expect(result).toHaveLength(3) // offday, sunday, both
    expect(result.map(h => h.id)).toEqual(['1', '3', '4'])
  })

  it('sorts by order', () => {
    const habits = [
      makeHabit('3', { order: 3 }),
      makeHabit('1', { order: 1 }),
      makeHabit('2', { order: 2 }),
    ]
    const result = getHabitsForTemplate(habits, 'workday')
    expect(result.map(h => h.id)).toEqual(['1', '2', '3'])
  })
})

describe('groupByPack', () => {
  it('groups habits by pack', () => {
    const habits = [
      makeHabit('1', { pack: 'builder' }),
      makeHabit('2', { pack: 'body' }),
      makeHabit('3', { pack: 'builder' }),
    ]
    const groups = groupByPack(habits)
    expect(groups.builder).toHaveLength(2)
    expect(groups.body).toHaveLength(1)
    expect(groups.revenue).toBeUndefined()
  })

  it('returns empty object for empty input', () => {
    expect(groupByPack([])).toEqual({})
  })
})
