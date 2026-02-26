const KEYS = {
  habits: 'dmb-habits',
  dayLogs: 'dmb-dayLogs',
  config: 'dmb-config',
  notionConfig: 'dmb-notionConfig',
  notionTasks: 'dmb-notionTasks',
}

export function loadHabits() {
  try {
    const raw = localStorage.getItem(KEYS.habits)
    return raw ? JSON.parse(raw) : null
  } catch (err) { console.error('Failed to load habits:', err); return null }
}

export function saveHabits(habits) {
  localStorage.setItem(KEYS.habits, JSON.stringify(habits))
}

export function loadDayLogs() {
  try {
    const raw = localStorage.getItem(KEYS.dayLogs)
    return raw ? JSON.parse(raw) : {}
  } catch (err) { console.error('Failed to load dayLogs:', err); return {} }
}

export function saveDayLogs(logs) {
  localStorage.setItem(KEYS.dayLogs, JSON.stringify(logs))
}

export function loadConfig() {
  try {
    const raw = localStorage.getItem(KEYS.config)
    return raw ? JSON.parse(raw) : null
  } catch (err) { console.error('Failed to load config:', err); return null }
}

export function saveConfig(config) {
  localStorage.setItem(KEYS.config, JSON.stringify(config))
}

export function loadNotionConfig() {
  try {
    const raw = localStorage.getItem(KEYS.notionConfig)
    return raw ? JSON.parse(raw) : null
  } catch (err) { console.error('Failed to load notionConfig:', err); return null }
}

export function saveNotionConfig(config) {
  localStorage.setItem(KEYS.notionConfig, JSON.stringify(config))
}

export function loadNotionTasks() {
  try {
    const raw = localStorage.getItem(KEYS.notionTasks)
    return raw ? JSON.parse(raw) : null
  } catch (err) { console.error('Failed to load notionTasks:', err); return null }
}

export function saveNotionTasks(data) {
  localStorage.setItem(KEYS.notionTasks, JSON.stringify(data))
}

export function exportAllData() {
  return JSON.stringify({
    habits: loadHabits(),
    dayLogs: loadDayLogs(),
    config: loadConfig(),
    notionConfig: loadNotionConfig(),
    notionTasks: loadNotionTasks(),
    exportedAt: new Date().toISOString(),
  }, null, 2)
}

function validateImportData(data) {
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    throw new Error('Import data must be a JSON object')
  }
  if (data.habits !== undefined) {
    if (!Array.isArray(data.habits)) throw new Error('habits must be an array')
    for (const h of data.habits) {
      if (typeof h !== 'object' || !h.id || !h.name || typeof h.xp !== 'number') {
        throw new Error('Each habit must have id, name, and numeric xp')
      }
    }
  }
  if (data.dayLogs !== undefined) {
    if (typeof data.dayLogs !== 'object' || Array.isArray(data.dayLogs)) {
      throw new Error('dayLogs must be an object')
    }
    for (const [key, log] of Object.entries(data.dayLogs)) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) throw new Error(`Invalid dayLog key: ${key}`)
      if (!Array.isArray(log.completed)) throw new Error(`dayLog ${key} must have completed array`)
    }
  }
}

export function importAllData(jsonStr) {
  const data = JSON.parse(jsonStr)
  validateImportData(data)
  if (data.habits) saveHabits(data.habits)
  if (data.dayLogs) saveDayLogs(data.dayLogs)
  if (data.config) saveConfig(data.config)
  if (data.notionConfig) saveNotionConfig(data.notionConfig)
  if (data.notionTasks) saveNotionTasks(data.notionTasks)
  return data
}

export function clearAllData() {
  Object.values(KEYS).forEach(k => localStorage.removeItem(k))
}

// ═══════════════════════════════════════════
//  SUPABASE CACHE HELPERS
// ═══════════════════════════════════════════

const CACHE_PREFIX = 'dmb-cache-'

export function loadCache(key) {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

export function saveCache(key, data) {
  try {
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(data))
  } catch { /* quota exceeded, silently ignore */ }
}

export function clearCache(key) {
  localStorage.removeItem(CACHE_PREFIX + key)
}
