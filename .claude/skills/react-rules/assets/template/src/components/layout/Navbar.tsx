import { NavLink } from 'react-router'

type NavItem = {
  to: string
  label: string
  end?: boolean
}

// Para agregar una página al menú, agrega su entrada aquí.
const NAV_ITEMS: NavItem[] = [{ to: '/', label: 'Inicio', end: true }]

export function Navbar() {
  return (
    <nav aria-label="Navegación principal">
      <ul className="flex flex-wrap gap-2">
        {NAV_ITEMS.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                  isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              {item.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
