import { ENERGY_LEVELS } from '../../data/energyLevels'
import { Panel } from '../shared/Panel'
import RSIcon from '../shared/RSIcon'

export default function EnergyCheckIn({ energyLevel, onEnergyLevel }) {
  return (
    <Panel title="Energy Check-In" icon="zap">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {ENERGY_LEVELS.map(level => (
          <button
            key={level.id}
            onClick={() => onEnergyLevel(level.id)}
            className={`flex flex-col items-center gap-1.5 p-3 rounded-sm border transition-all cursor-pointer ${
              energyLevel === level.id
                ? 'border-rs-gold bg-rs-gold/15 shadow-[0_0_8px_rgba(200,169,78,0.2)]'
                : 'border-rs-stone/60 bg-rs-bg/30 hover:bg-rs-panel-light/50 hover:border-rs-border'
            }`}
          >
            <RSIcon
              name={level.icon}
              size={24}
              className={energyLevel === level.id ? 'text-rs-gold' : 'text-rs-parchment-dark'}
            />
            <span className={`text-[10px] font-bold ${
              energyLevel === level.id ? 'rs-gold' : 'text-rs-parchment-dark'
            }`}>
              {level.label}
            </span>
          </button>
        ))}
      </div>
    </Panel>
  )
}
