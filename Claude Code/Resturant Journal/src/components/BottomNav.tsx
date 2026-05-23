import { NavLink } from 'react-router-dom'

const navItems = [
  { to: '/', label: 'Feed', icon: '🏠' },
  { to: '/search', label: 'Search', icon: '🔍' },
  { to: '/map', label: 'Map', icon: '🗺️' },
  { to: '/settings', label: 'Settings', icon: '⚙️' },
]

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-stone-100 pb-safe">
      <div className="flex">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex-1 flex flex-col items-center gap-0.5 py-2.5 text-xs transition-colors ${
                isActive ? 'text-orange-500' : 'text-stone-400'
              }`
            }
          >
            <span className="text-xl leading-none">{item.icon}</span>
            <span className="font-medium">{item.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
