import { PACK_ORDER } from '../data/packs'

const VALID_PACKS = new Set(PACK_ORDER)

/**
 * Converts incomplete Notion tasks into habit objects for the quest log.
 * Only includes tasks that are NOT done — done tasks are handled separately.
 * Filters out tasks with missing name or notionId, and normalizes unknown packs.
 */
export function notionTasksToHabits(notionTasks) {
  if (!notionTasks || !Array.isArray(notionTasks)) return []

  return notionTasks
    .filter(t => !t.done && t.notionId && t.name)
    .map(t => ({
      id: `notion-${t.notionId}`,
      name: t.name,
      pack: VALID_PACKS.has(t.pack) ? t.pack : 'systems',
      xp: 10,
      schedule: 'both',
      keystone: false,
      mvd: false,
      active: true,
      order: 9000,
      source: 'notion',
      notionUrl: t.url,
    }))
}

/**
 * Returns prefixed IDs for tasks marked done in Notion.
 * These are merged into effectiveCompleted at render time.
 */
export function getNotionCompletedIds(notionTasks) {
  if (!notionTasks || !Array.isArray(notionTasks)) return []

  return notionTasks
    .filter(t => t.done && t.notionId)
    .map(t => `notion-${t.notionId}`)
}
