import { PACKS, PACK_ORDER } from '../../data/packs'
import RSIcon from '../shared/RSIcon'
import SimulateButton from '../strategy/SimulateButton'

export default function FocusAreasPanel({ rebalance }) {
  const { rates, average, weakest, daysAnalyzed } = rebalance

  if (daysAnalyzed === 0) {
    return (
      <div className="text-center text-xs text-rs-text-dim py-3">
        Complete a full day to unlock focus insights
      </div>
    )
  }

  function fillClass(rate) {
    if (rate > 0.75) return 'rs-focus-fill-green'
    if (rate > 0.50) return 'rs-focus-fill-gold'
    if (rate > 0.25) return 'rs-focus-fill-amber'
    return 'rs-focus-fill-red'
  }

  return (
    <div className="space-y-2">
      {weakest && (
        <div className="rs-weakest-callout">
          <div className="text-[10px] text-amber-400 font-bold mb-0.5 flex items-center gap-1">
            <RSIcon name="warning" size={12} />
            Weakest Link
          </div>
          <div className="flex items-center gap-2">
            <RSIcon
              name={PACKS[weakest].icon}
              size={14}
              style={{ color: `var(--color-${PACKS[weakest].color})` }}
            />
            <span className="text-xs text-rs-parchment-dark font-semibold">{PACKS[weakest].name}</span>
            <span className="font-['Press_Start_2P'] text-[9px] text-amber-400 ml-auto">
              {Math.round(rates[weakest] * 100)}%
            </span>
          </div>
        </div>
      )}
      <div className="space-y-1.5">
        {PACK_ORDER.filter(p => rates[p] !== null).map(packKey => (
          <div key={packKey}>
            <div className="flex items-center justify-between mb-0.5">
              <div className="flex items-center gap-1.5">
                <RSIcon
                  name={PACKS[packKey].icon}
                  size={12}
                  style={{ color: `var(--color-${PACKS[packKey].color})` }}
                />
                <span className="text-[10px] text-rs-text-dim">{PACKS[packKey].name}</span>
              </div>
              <span className="font-['Press_Start_2P'] text-[8px] text-rs-text-dim">
                {Math.round(rates[packKey] * 100)}%
              </span>
            </div>
            <div className="rs-focus-track">
              <div
                className={`rs-focus-fill ${fillClass(rates[packKey])}`}
                style={{ width: `${Math.round(rates[packKey] * 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
      <div className="text-[9px] text-rs-text-dim text-center pt-1">
        Avg: {Math.round(average * 100)}% &middot; {daysAnalyzed}d window
      </div>
      <div className="text-center pt-1">
        <SimulateButton type="rebalancing" label="Rebalance" />
      </div>
    </div>
  )
}
