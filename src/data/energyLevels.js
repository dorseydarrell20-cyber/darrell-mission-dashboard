export const ENERGY_LEVELS = [
  { id: 'deep_focus', label: 'Deep Focus', emoji: '\u{1F9E0}', xpScale: 25 },
  { id: 'active', label: 'Active', emoji: '\u{26A1}', xpScale: 15 },
  { id: 'light', label: 'Light', emoji: '\u{1F333}', xpScale: 10 },
  { id: 'passive', label: 'Passive', emoji: '\u{1F319}', xpScale: 5 },
]

export const ENERGY_LEVEL_MAP = Object.fromEntries(
  ENERGY_LEVELS.map(e => [e.id, e])
)
