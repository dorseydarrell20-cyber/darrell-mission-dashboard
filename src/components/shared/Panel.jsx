import RSIcon from './RSIcon'

export function Panel({ title, icon, children, className = '', bodyClass = '', variant = 'stone' }) {
  const panelCls = variant === 'parchment'
    ? 'rs-panel-stone rs-panel-parchment'
    : 'rs-panel-stone'

  return (
    <div className={`${panelCls} ${className}`}>
      {title && (
        <div className="rs-panel-title">
          {icon && (
            typeof icon === 'string' && icon.length <= 20
              ? <RSIcon name={icon} size={16} className="text-rs-gold" />
              : <span className="text-base">{icon}</span>
          )}
          <span className="rs-gold text-sm font-bold tracking-wide uppercase font-['MedievalSharp']">{title}</span>
        </div>
      )}
      <div className={`rs-panel-body ${bodyClass}`}>{children}</div>
    </div>
  )
}

export function XPBar({ current, max, gold = false, label }) {
  const pct = max > 0 ? Math.min((current / max) * 100, 100) : 0
  return (
    <div>
      {label && <div className="text-[10px] text-rs-text-dim mb-1 uppercase tracking-widest">{label}</div>}
      <div className="rs-xp-track">
        <div
          className={`rs-xp-fill ${gold ? 'rs-xp-fill-gold' : ''}`}
          style={{ width: `${pct}%` }}
        />
        <div className="rs-xp-text">{current} / {max} XP</div>
      </div>
    </div>
  )
}
