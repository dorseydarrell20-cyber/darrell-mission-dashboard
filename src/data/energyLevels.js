export const ENERGY_LEVELS = [
  { id: 'deep_focus', label: 'Deep Focus', icon: 'brain', xpScale: 25 },
  { id: 'active', label: 'Active', icon: 'zap', xpScale: 15 },
  { id: 'light', label: 'Light', icon: 'tree-pine', xpScale: 10 },
  { id: 'passive', label: 'Passive', icon: 'moon', xpScale: 5 },
]

export const ENERGY_LEVEL_MAP = Object.fromEntries(
  ENERGY_LEVELS.map(e => [e.id, e])
)
