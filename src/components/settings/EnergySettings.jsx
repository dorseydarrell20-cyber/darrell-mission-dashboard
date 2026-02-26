import { ENERGY_LEVELS } from '../../data/energyLevels'

export default function EnergySettings() {
  return (
    <div>
      <span className="rs-gold text-sm font-bold block mb-2">Energy Levels</span>
      <div className="space-y-1.5">
        {ENERGY_LEVELS.map(level => (
          <div key={level.id} className="flex items-center gap-2 px-2 py-1.5 border border-rs-border/30 rounded bg-rs-bg/30">
            <span className="text-base">{level.emoji}</span>
            <span className="text-xs text-rs-parchment-dark flex-1">{level.label}</span>
            <span className="text-[9px] text-rs-text-dim">{level.xpScale} XP/task</span>
          </div>
        ))}
      </div>
      <div className="text-[9px] text-rs-text-dim mt-2">
        Energy-to-time mapping will be configurable in Phase 2
      </div>
    </div>
  )
}
