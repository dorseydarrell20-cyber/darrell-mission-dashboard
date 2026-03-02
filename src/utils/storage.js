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
  try { localStorage.setItem(KEYS.habits, JSON.stringify(habits)) }
  catch (err) { console.error('Failed to save habits:', err) }
}

export function loadDayLogs() {
  try {
    const raw = localStorage.getItem(KEYS.dayLogs)
    return raw ? JSON.parse(raw) : {}
  } catch (err) { console.error('Failed to load dayLogs:', err); return {} }
}

export function saveDayLogs(logs) {
  try { localStorage.setItem(KEYS.dayLogs, JSON.stringify(logs)) }
  catch (err) { console.error('Failed to save dayLogs:', err) }
}

export function loadConfig() {
  try {
    const raw = localStorage.getItem(KEYS.config)
    return raw ? JSON.parse(raw) : null
  } catch (err) { console.error('Failed to load config:', err); return null }
}

export function saveConfig(config) {
  try { localStorage.setItem(KEYS.config, JSON.stringify(config)) }
  catch (err) { console.error('Failed to save config:', err) }
}

export function loadNotionConfig() {
  try {
    const raw = localStorage.getItem(KEYS.notionConfig)
    return raw ? JSON.parse(raw) : null
  } catch (err) { console.error('Failed to load notionConfig:', err); return null }
}

export function saveNotionConfig(config) {
  try { localStorage.setItem(KEYS.notionConfig, JSON.stringify(config)) }
  catch (err) { console.error('Failed to save notionConfig:', err) }
}

export function loadNotionTasks() {
  try {
    const raw = localStorage.getItem(KEYS.notionTasks)
    return raw ? JSON.parse(raw) : null
  } catch (err) { console.error('Failed to load notionTasks:', err); return null }
}

export function saveNotionTasks(data) {
  try { localStorage.setItem(KEYS.notionTasks, JSON.stringify(data)) }
  catch (err) { console.error('Failed to save notionTasks:', err) }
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

const ALLOWED_SUPABASE_HOST_RE = /^[a-z0-9]+\.supabase\.co$/

function validateNotionConfig(config) {
  if (typeof config !== 'object' || config === null) return config
  // Prevent supabaseUrl from being redirected to a malicious server
  if (config.supabaseUrl) {
    try {
      const url = new URL(config.supabaseUrl)
      if (url.protocol !== 'https:' || !ALLOWED_SUPABASE_HOST_RE.test(url.hostname)) {
        delete config.supabaseUrl
      }
    } catch {
      delete config.supabaseUrl
    }
  }
  return config
}

export function importAllData(jsonStr) {
  const data = JSON.parse(jsonStr)
  validateImportData(data)
  if (data.habits) saveHabits(data.habits)
  if (data.dayLogs) saveDayLogs(data.dayLogs)
  if (data.config) saveConfig(data.config)
  if (data.notionConfig) saveNotionConfig(validateNotionConfig(data.notionConfig))
  if (data.notionTasks) saveNotionTasks(data.notionTasks)
  return data
}

export function clearAllData() {
  Object.values(KEYS).forEach(k => localStorage.removeItem(k))
}
