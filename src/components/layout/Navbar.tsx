import { NavLink } from 'react-router'

type NavItem = {
  to: string
  label: string
  end?: boolean
}

// Para agregar una página al menú, agrega su entrada aquí.
const NAV_ITEMS: NavItem[] = [{ to: '/', label: 'Inicio', end: true }]

// Pestañas de un fichero: la activa tiene el color de la hoja y se une con ella.
export function Navbar() {
  return (
    <nav aria-label="Navegación principal" className="overflow-x-auto px-4 sm:px-6">
      <ul className="flex gap-1">
        {NAV_ITEMS.map((item) => (
          <li key={item.to}>
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `block rounded-t-lg px-4 py-2.5 font-medium whitespace-nowrap -outline-offset-4 ${
                  isActive ? 'bg-canvas text-ink' : 'text-line outline-surface hover:bg-ink-soft hover:text-surface'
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
