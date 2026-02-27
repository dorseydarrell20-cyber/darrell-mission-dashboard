export const DEFAULT_TIME_BLOCKS = [
  { dayOfWeek: null, startTime: '06:00', endTime: '08:00', blockType: 'deep_work', energyRequired: 5, label: 'Morning Deep Work' },
  { dayOfWeek: null, startTime: '08:00', endTime: '09:00', blockType: 'break', energyRequired: 1, label: 'Breakfast Break' },
  { dayOfWeek: null, startTime: '09:00', endTime: '12:00', blockType: 'deep_work', energyRequired: 4, label: 'Focus Block' },
  { dayOfWeek: null, startTime: '12:00', endTime: '13:00', blockType: 'break', energyRequired: 1, label: 'Lunch Break' },
  { dayOfWeek: null, startTime: '13:00', endTime: '15:00', blockType: 'light_work', energyRequired: 3, label: 'Afternoon Light' },
  { dayOfWeek: null, startTime: '15:00', endTime: '17:00', blockType: 'light_work', energyRequired: 2, label: 'Wind Down' },
  { dayOfWeek: null, startTime: '17:00', endTime: '19:00', blockType: 'personal', energyRequired: 2, label: 'Personal Time' },
  { dayOfWeek: null, startTime: '19:00', endTime: '21:00', blockType: 'flex', energyRequired: 1, label: 'Evening Flex' },
]

export const BLOCK_TYPE_COLORS = {
  deep_work: { bg: 'bg-blue-900/30', border: 'border-blue-700', text: 'text-blue-300' },
  light_work: { bg: 'bg-green-900/30', border: 'border-green-700', text: 'text-green-300' },
  break: { bg: 'bg-rs-bg/50', border: 'border-rs-border/30', text: 'text-rs-text-dim' },
  personal: { bg: 'bg-purple-900/30', border: 'border-purple-700', text: 'text-purple-300' },
  flex: { bg: 'bg-amber-900/30', border: 'border-amber-700', text: 'text-amber-300' },
}

export const BLOCK_TYPE_LABELS = {
  deep_work: 'Deep Work',
  light_work: 'Light Work',
  break: 'Break',
  personal: 'Personal',
  flex: 'Flex',
}
