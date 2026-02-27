import { NavLink } from 'react-router-dom'
import RSIcon from '../shared/RSIcon'

const NAV_ITEMS = [
  { to: '/', label: 'Command', icon: 'swords' },
  { to: '/scheduler', label: 'Schedule', icon: 'calendar' },
  { to: '/goals', label: 'Goals', icon: 'target' },
  { to: '/vision', label: 'Vision', icon: 'sparkles' },
  { to: '/strategy', label: 'Strategy', icon: 'scale' },
]

export default function NavBar() {
  return (
    <nav className="rs-tab-bar lg:static rs-nav-mobile">
      {NAV_ITEMS.map(item => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className={({ isActive }) =>
            `rs-tab ${isActive ? 'rs-tab-active' : ''}`
          }
        >
          <RSIcon name={item.icon} size={18} />
          <span className="tracking-wide">{item.label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
