import { ENERGY_LEVELS } from '../../data/energyLevels'
import RSIcon from '../shared/RSIcon'

export default function EnergySettings() {
  return (
    <div>
      <span className="rs-gold text-sm font-bold block mb-2 font-['MedievalSharp']">Energy Levels</span>
      <div className="space-y-1.5">
        {ENERGY_LEVELS.map(level => (
          <div key={level.id} className="flex items-center gap-2 px-2 py-1.5 border border-rs-stone/40 rounded-sm bg-rs-bg/30">
            <RSIcon name={level.icon} size={16} className="text-rs-gold" />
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
