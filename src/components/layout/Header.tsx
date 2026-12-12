import { Link } from 'react-router'
import { APP_NAME } from '../../lib/config.ts'
import { Navbar } from './Navbar.tsx'

export function Header() {
  return (
    <header className="bg-ink text-surface">
      <div className="px-4 pt-4 pb-3 sm:px-6">
        <Link to="/" className="rounded-sm text-xl font-bold font-stretch-expanded outline-surface">
          {APP_NAME}
        </Link>
      </div>
      <Navbar />
    </header>
  )
}
