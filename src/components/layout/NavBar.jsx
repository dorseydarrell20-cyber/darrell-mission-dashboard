import { NavLink } from 'react-router-dom'

const NAV_ITEMS = [
  { to: '/', label: 'Command Center', icon: '\u{2694}\u{FE0F}' },
  { to: '/scheduler', label: 'Schedule', icon: '\u{1F4C5}' },
  { to: '/goals', label: 'Goals', icon: '\u{1F3AF}' },
  { to: '/vision', label: 'Vision', icon: '\u{1F52E}' },
  { to: '/settings', label: 'Settings', icon: '\u{2699}\u{FE0F}' },
]

export default function NavBar() {
  return (
    <nav className="rs-panel m-2 mt-0" style={{ borderRadius: '0 0 4px 4px' }}>
      <div className="flex items-center justify-around px-2 py-1.5">
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 px-3 py-1 rounded-sm text-[10px] transition-colors ${
                isActive
                  ? 'rs-gold-bright bg-rs-gold/10 border border-rs-gold/30'
                  : 'text-rs-text-dim hover:text-rs-parchment-dark hover:bg-rs-panel-light/50 border border-transparent'
              }`
            }
          >
            <span className="text-base">{item.icon}</span>
            <span className="font-semibold tracking-wide">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
