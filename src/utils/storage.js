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
  } catch { return null }
}

export function saveHabits(habits) {
  localStorage.setItem(KEYS.habits, JSON.stringify(habits))
}

export function loadDayLogs() {
  try {
    const raw = localStorage.getItem(KEYS.dayLogs)
    return raw ? JSON.parse(raw) : {}
  } catch { return {} }
}

export function saveDayLogs(logs) {
  localStorage.setItem(KEYS.dayLogs, JSON.stringify(logs))
}

export function loadConfig() {
  try {
    const raw = localStorage.getItem(KEYS.config)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

export function saveConfig(config) {
  localStorage.setItem(KEYS.config, JSON.stringify(config))
}

export function loadNotionConfig() {
  try {
    const raw = localStorage.getItem(KEYS.notionConfig)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

export function saveNotionConfig(config) {
  localStorage.setItem(KEYS.notionConfig, JSON.stringify(config))
}

export function loadNotionTasks() {
  try {
    const raw = localStorage.getItem(KEYS.notionTasks)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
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

export function importAllData(jsonStr) {
  const data = JSON.parse(jsonStr)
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
