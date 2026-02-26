import { useState } from 'react'
import { XPBar } from '../shared/Panel'
import { ENERGY_LEVELS } from '../../data/energyLevels'

export default function CharacterPanel({ xp, levelInfo, totalXP, streak, mvdComplete, mvdHabits, completedIds, energyLevel, onEnergyLevel }) {
  const currentEnergy = ENERGY_LEVELS.find(e => e.id === energyLevel)
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="space-y-4">
      {/* Level Badge */}
      <div className="text-center py-3">
        <div className="inline-block border-2 border-rs-border rounded bg-gradient-to-b from-rs-panel-light to-rs-panel p-4 shadow-lg">
          <div className="text-[9px] text-rs-text-dim uppercase tracking-widest mb-1">Combat Level</div>
          <div className="font-['Press_Start_2P'] text-3xl rs-gold-bright">{levelInfo.level}</div>
        </div>
        <div className="mt-2 text-[10px] text-rs-text-dim">
          Total: <span className="rs-gold font-['Press_Start_2P'] text-[9px]">{totalXP.toLocaleString()}</span> XP
        </div>
      </div>

      {/* Level Progress */}
      <XPBar
        current={levelInfo.xpInLevel}
        max={levelInfo.xpForNext}
        gold
        label="Next Level"
      />

      <div className="rs-divider" />

      {/* Today's XP */}
      <XPBar
        current={xp.xpEarned}
        max={xp.xpPossibleMax}
        gold={xp.keystoneBonus}
        label={`Today's XP${xp.keystoneBonus ? ' (1.5x Bonus!)' : ''}`}
      />

      {/* Habits Progress */}
      <div className="flex justify-between text-xs">
        <span className="text-rs-text-dim">Quests</span>
        <span className="rs-gold">{xp.habitsComplete}/{xp.habitsTotal}</span>
      </div>

      <div className="rs-divider" />

      {/* MVD Status */}
      <div>
        <div className="text-[10px] text-rs-text-dim uppercase tracking-widest mb-2">Minimum Viable Day</div>
        <div className={`border-2 rounded p-2 text-center ${
          mvdComplete
            ? 'border-rs-gold bg-rs-gold/10'
            : 'border-rs-border bg-rs-bg/50'
        }`}>
          {mvdComplete ? (
            <span className="rs-gold-bright text-sm font-bold">MVD Complete</span>
          ) : (
            <span className="text-rs-text-dim text-xs">
              {mvdHabits.filter(h => completedIds.includes(h.id)).length}/{mvdHabits.length} essentials
            </span>
          )}
        </div>
        <div className="mt-1.5 space-y-1">
          {mvdHabits.map(h => (
            <div key={h.id} className={`text-[10px] px-2 py-1 rounded-sm border ${
              completedIds.includes(h.id)
                ? 'border-rs-gold/30 text-rs-gold bg-rs-gold/5'
                : 'border-rs-border/30 text-rs-text-dim'
            }`}>
              {h.name.length > 35 ? h.name.slice(0, 35) + '...' : h.name}
            </div>
          ))}
        </div>
      </div>

      <div className="rs-divider" />

      {/* Overall Streak */}
      <div className="text-center">
        <div className="text-[10px] text-rs-text-dim uppercase tracking-widest mb-1">Streak</div>
        <div className="flex items-center justify-center gap-2">
          <span className={`text-2xl ${streak > 0 ? 'rs-fire' : ''}`} aria-label={streak > 0 ? 'Active streak' : 'No streak'}>
            {streak > 0 ? '\u{1F525}' : '\u{1F9CA}'}
          </span>
          <span className="font-['Press_Start_2P'] text-xl rs-gold">{streak}</span>
          <span className="text-[10px] text-rs-text-dim">days</span>
        </div>
      </div>

      <div className="rs-divider" />

      {/* Energy Level (replaces State Tag) */}
      <div className="relative">
        <div className="text-[10px] text-rs-text-dim uppercase tracking-widest mb-1.5">Energy</div>
        <button onClick={() => setMenuOpen(!menuOpen)} className="rs-btn w-full text-left flex items-center gap-2" aria-label="Select energy level" aria-expanded={menuOpen}>
          <span>{currentEnergy ? currentEnergy.emoji : '\u{1F3AF}'}</span>
          <span className="text-xs">{currentEnergy ? currentEnergy.label : 'Select Energy'}</span>
          <span className="ml-auto text-rs-text-dim text-[10px]">&#9660;</span>
        </button>
        {menuOpen && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
            <div className="absolute bottom-full mb-1 left-0 right-0 z-20 rs-panel">
              <div className="rs-panel-body p-1">
                {energyLevel && (
                  <button onClick={() => { onEnergyLevel(null); setMenuOpen(false) }}
                    className="w-full text-left px-2 py-1.5 text-[11px] text-rs-text-dim hover:bg-rs-gold/5 rounded-sm">
                    Clear
                  </button>
                )}
                {ENERGY_LEVELS.map(level => (
                  <button key={level.id}
                    onClick={() => { onEnergyLevel(level.id); setMenuOpen(false) }}
                    className={`w-full text-left px-2 py-1.5 text-[11px] hover:bg-rs-gold/5 rounded-sm flex items-center gap-2 ${
                      energyLevel === level.id ? 'rs-gold' : 'text-rs-parchment-dark'
                    }`}>
                    <span>{level.emoji}</span><span>{level.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
