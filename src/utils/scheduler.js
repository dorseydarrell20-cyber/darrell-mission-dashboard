/**
 * Client-side scheduling engine for Quest Log v2.0
 */

/**
 * Calculate how many minutes a time block spans.
 */
function blockMinutes(block) {
  const [sh, sm] = block.startTime.split(':').map(Number)
  const [eh, em] = block.endTime.split(':').map(Number)
  return (eh * 60 + em) - (sh * 60 + sm)
}

/**
 * Score a task for scheduling priority.
 * Higher priority + better energy match = higher score.
 */
function taskScore(task, block) {
  const priorityWeight = task.priority || 3
  // Energy match: closer match between task needs and block energy = bonus
  const energyDiff = Math.abs((task.priority || 3) - (block.energyRequired || 3))
  const energyBonus = Math.max(0, 5 - energyDiff)
  return priorityWeight * 2 + energyBonus
}

/**
 * Sort tasks by priority * energy match score against available blocks.
 * Falls back to priority-only sort if no blocks provided.
 */
export function sortTasksByPriority(tasks, timeBlocks = []) {
  if (!tasks || tasks.length === 0) return []

  // If no blocks, sort purely by priority (descending)
  if (!timeBlocks || timeBlocks.length === 0) {
    return [...tasks].sort((a, b) => (b.priority || 3) - (a.priority || 3))
  }

  // Use the highest-energy block as reference for scoring
  const refBlock = timeBlocks.reduce((best, b) =>
    (b.energyRequired || 0) > (best.energyRequired || 0) ? b : best, timeBlocks[0])

  return [...tasks].sort((a, b) => taskScore(b, refBlock) - taskScore(a, refBlock))
}

/**
 * Assign sorted tasks to time blocks, respecting capacity.
 * Returns { scheduled: Map<blockId, task[]>, overflow: task[] }
 */
export function assignTasksToBlocks(sortedTasks, timeBlocks) {
  const scheduled = new Map()
  const overflow = []
  const blockCapacity = new Map()

  // Initialize capacity for each block
  for (const block of timeBlocks) {
    const capacity = blockMinutes(block)
    blockCapacity.set(block.id, capacity)
    scheduled.set(block.id, [])
  }

  for (const task of sortedTasks) {
    // If task already assigned to a specific block, try that first
    if (task.timeBlockId && blockCapacity.has(task.timeBlockId)) {
      const remaining = blockCapacity.get(task.timeBlockId)
      const est = task.estimatedMinutes || 30
      if (remaining >= est) {
        scheduled.get(task.timeBlockId).push(task)
        blockCapacity.set(task.timeBlockId, remaining - est)
        continue
      }
    }

    // Find best-fit block (matching energy, has capacity)
    let placed = false
    const workBlocks = timeBlocks
      .filter(b => b.blockType !== 'break')
      .sort((a, b) => {
        // Prefer blocks where energy matches task priority
        const aDiff = Math.abs((a.energyRequired || 3) - (task.priority || 3))
        const bDiff = Math.abs((b.energyRequired || 3) - (task.priority || 3))
        return aDiff - bDiff
      })

    for (const block of workBlocks) {
      const remaining = blockCapacity.get(block.id)
      const est = task.estimatedMinutes || 30
      if (remaining >= est) {
        scheduled.get(block.id).push(task)
        blockCapacity.set(block.id, remaining - est)
        placed = true
        break
      }
    }

    if (!placed) {
      overflow.push(task)
    }
  }

  return { scheduled, overflow }
}

/**
 * Calculate XP for a completed task based on energy level.
 * deep_focus=25, active=15, light=10, passive=5
 */
export function calcTaskXP(task, energyLevel) {
  const xpMap = {
    deep_focus: 25,
    active: 15,
    light: 10,
    passive: 5,
  }
  const baseXP = xpMap[energyLevel] || 10
  const priorityMultiplier = (task.priority || 3) / 3
  return Math.round(baseXP * priorityMultiplier)
}
