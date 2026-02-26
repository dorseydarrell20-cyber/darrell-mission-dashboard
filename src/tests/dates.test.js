import { describe, it, expect } from 'vitest'
import { toDateStr, parseDate, getDayOfWeek, getTemplate, getWeekDates, getMonthDates } from '../utils/dates'

describe('toDateStr', () => {
  it('formats a date as YYYY-MM-DD', () => {
    const d = new Date(2026, 0, 15) // Jan 15, 2026
    expect(toDateStr(d)).toBe('2026-01-15')
  })

  it('pads single-digit months and days', () => {
    const d = new Date(2026, 2, 5) // Mar 5, 2026
    expect(toDateStr(d)).toBe('2026-03-05')
  })

  it('defaults to current date', () => {
    const result = toDateStr()
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})

describe('parseDate', () => {
  it('parses YYYY-MM-DD string', () => {
    const d = parseDate('2026-01-15')
    expect(d.getFullYear()).toBe(2026)
    expect(d.getMonth()).toBe(0) // January
    expect(d.getDate()).toBe(15)
  })
})

describe('getDayOfWeek', () => {
  it('returns 0 for Sunday', () => {
    // 2026-01-04 is a Sunday
    expect(getDayOfWeek('2026-01-04')).toBe(0)
  })

  it('returns 1 for Monday', () => {
    // 2026-01-05 is a Monday
    expect(getDayOfWeek('2026-01-05')).toBe(1)
  })

  it('returns 6 for Saturday', () => {
    // 2026-01-03 is a Saturday
    expect(getDayOfWeek('2026-01-03')).toBe(6)
  })
})

describe('getTemplate', () => {
  it('returns sunday for Sunday', () => {
    expect(getTemplate('2026-01-04')).toBe('sunday')
  })

  it('returns offday for Saturday', () => {
    expect(getTemplate('2026-01-03')).toBe('offday')
  })

  it('returns workday for Mon-Fri', () => {
    expect(getTemplate('2026-01-05')).toBe('workday') // Monday
    expect(getTemplate('2026-01-09')).toBe('workday') // Friday
  })
})

describe('getWeekDates', () => {
  it('returns 7 dates starting from Monday', () => {
    const dates = getWeekDates('2026-01-07') // Wednesday
    expect(dates).toHaveLength(7)
    expect(dates[0]).toBe('2026-01-05') // Monday
    expect(dates[6]).toBe('2026-01-11') // Sunday
  })

  it('handles Sunday correctly', () => {
    const dates = getWeekDates('2026-01-04') // Sunday
    expect(dates[0]).toBe('2025-12-29') // Previous Monday
    expect(dates[6]).toBe('2026-01-04') // Sunday
  })
})

describe('getMonthDates', () => {
  it('returns all dates in a month', () => {
    const dates = getMonthDates('2026-01-15')
    expect(dates).toHaveLength(31)
    expect(dates[0]).toBe('2026-01-01')
    expect(dates[30]).toBe('2026-01-31')
  })

  it('handles February correctly', () => {
    const dates = getMonthDates('2026-02-10')
    expect(dates).toHaveLength(28)
  })

  it('handles leap year February', () => {
    const dates = getMonthDates('2028-02-10')
    expect(dates).toHaveLength(29)
  })
})
