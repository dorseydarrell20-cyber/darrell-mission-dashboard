const KEYS = {
  habits: 'dmb-habits',
  dayLogs: 'dmb-dayLogs',
  config: 'dmb-config',
  notionConfig: 'dmb-notionConfig',
  notionTasks: 'dmb-notionTasks',
  scheduledTasks: 'dmb-scheduledTasks',
  timeBlocks: 'dmb-timeBlocks',
  goals: 'dmb-goals',
  milestones: 'dmb-milestones',
  xpEvents: 'dmb-xpEvents',
  visionItems: 'dmb-visionItems',
  aiBriefing: 'dmb-ai-briefing',
  aiSettings: 'dmb-ai-settings',
  reflection: 'dmb-reflection',
  savedInsights: 'dmb-saved-insights',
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

export function loadScheduledTasks() {
  try {
    const raw = localStorage.getItem(KEYS.scheduledTasks)
    return raw ? JSON.parse(raw) : null
  } catch (err) { console.error('Failed to load scheduledTasks:', err); return null }
}

export function saveScheduledTasks(tasks) {
  localStorage.setItem(KEYS.scheduledTasks, JSON.stringify(tasks))
}

export function loadTimeBlocks() {
  try {
    const raw = localStorage.getItem(KEYS.timeBlocks)
    return raw ? JSON.parse(raw) : null
  } catch (err) { console.error('Failed to load timeBlocks:', err); return null }
}

export function saveTimeBlocks(blocks) {
  localStorage.setItem(KEYS.timeBlocks, JSON.stringify(blocks))
}

// ═══════════════════════════════════════════
//  GOAL TRACKER STORAGE
// ═══════════════════════════════════════════

export function loadGoals() {
  try {
    const raw = localStorage.getItem(KEYS.goals)
    return raw ? JSON.parse(raw) : []
  } catch (err) { console.error('Failed to load goals:', err); return [] }
}

export function saveGoals(goals) {
  localStorage.setItem(KEYS.goals, JSON.stringify(goals))
}

export function loadMilestones() {
  try {
    const raw = localStorage.getItem(KEYS.milestones)
    return raw ? JSON.parse(raw) : []
  } catch (err) { console.error('Failed to load milestones:', err); return [] }
}

export function saveMilestones(milestones) {
  localStorage.setItem(KEYS.milestones, JSON.stringify(milestones))
}

export function loadXpEvents() {
  try {
    const raw = localStorage.getItem(KEYS.xpEvents)
    return raw ? JSON.parse(raw) : []
  } catch (err) { console.error('Failed to load xpEvents:', err); return [] }
}

export function saveXpEvents(events) {
  localStorage.setItem(KEYS.xpEvents, JSON.stringify(events))
}

// ═══════════════════════════════════════════
//  VISION BOARD STORAGE
// ═══════════════════════════════════════════

export function loadVisionItems() {
  try {
    const raw = localStorage.getItem(KEYS.visionItems)
    return raw ? JSON.parse(raw) : []
  } catch (err) { console.error('Failed to load visionItems:', err); return [] }
}

export function saveVisionItems(items) {
  localStorage.setItem(KEYS.visionItems, JSON.stringify(items))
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
  } catch (err) {
    if (err?.name === 'QuotaExceededError') {
      console.warn('localStorage quota exceeded for cache key:', key)
    }
  }
}

export function clearCache(key) {
  localStorage.removeItem(CACHE_PREFIX + key)
}

// ═══════════════════════════════════════════
//  AI BRIEFING CACHE
// ═══════════════════════════════════════════

export function loadAIBriefingCache() {
  try {
    const raw = localStorage.getItem(KEYS.aiBriefing)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

export function saveAIBriefingCache(data) {
  try {
    localStorage.setItem(KEYS.aiBriefing, JSON.stringify(data))
  } catch (err) {
    if (err?.name === 'QuotaExceededError') {
      console.warn('localStorage quota exceeded for AI briefing cache')
    }
  }
}

// ═══════════════════════════════════════════
//  AI SETTINGS
// ═══════════════════════════════════════════

export function loadAISettings() {
  try {
    const raw = localStorage.getItem(KEYS.aiSettings)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

export function saveAISettings(settings) {
  try {
    localStorage.setItem(KEYS.aiSettings, JSON.stringify(settings))
  } catch (err) {
    if (err?.name === 'QuotaExceededError') {
      console.warn('localStorage quota exceeded for AI settings')
    }
  }
}

// ═══════════════════════════════════════════
//  REFLECTION
// ═══════════════════════════════════════════

export function loadReflection(dateStr) {
  try {
    const raw = localStorage.getItem(KEYS.reflection)
    const all = raw ? JSON.parse(raw) : {}
    return all[dateStr] || null
  } catch { return null }
}

export function saveReflection(dateStr, data) {
  try {
    const raw = localStorage.getItem(KEYS.reflection)
    const all = raw ? JSON.parse(raw) : {}
    all[dateStr] = data
    localStorage.setItem(KEYS.reflection, JSON.stringify(all))
  } catch (err) {
    if (err?.name === 'QuotaExceededError') {
      console.warn('localStorage quota exceeded for reflection data')
    }
  }
}

// ═══════════════════════════════════════════
//  SAVED INSIGHTS STORAGE
// ═══════════════════════════════════════════

export function loadSavedInsights() {
  try {
    const raw = localStorage.getItem(KEYS.savedInsights)
    return raw ? JSON.parse(raw) : []
  } catch (err) { console.error('Failed to load savedInsights:', err); return [] }
}

export function saveSavedInsights(insights) {
  localStorage.setItem(KEYS.savedInsights, JSON.stringify(insights))
}
