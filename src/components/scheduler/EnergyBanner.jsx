export default function EnergyBanner({ energyLevel, onUndo }) {
  if (!energyLevel || energyLevel === 'deep_focus' || energyLevel === 'active') return null

  const isLow = energyLevel === 'passive'
  const label = isLow ? 'Low energy detected' : 'Light energy mode'
  const desc = isLow
    ? 'Demanding tasks moved to overflow'
    : 'High-priority tasks may be rescheduled'

  return (
    <div className="flex items-center justify-between gap-3 px-3 py-2 rounded border border-amber-700/50 bg-amber-900/20">
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-amber-400 text-base shrink-0">
          {isLow ? '\u26A0' : '\u26A1'}
        </span>
        <div className="min-w-0">
          <div className="text-amber-300 text-xs font-bold truncate">{label}</div>
          <div className="text-amber-300/60 text-[10px] truncate">{desc}</div>
        </div>
      </div>
      {onUndo && (
        <button
          onClick={onUndo}
          className="rs-btn text-[10px] px-2 py-1 shrink-0"
        >
          Undo
        </button>
      )}
    </div>
  )
}
