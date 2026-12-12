import { Link } from 'react-router'
import { APP_NAME } from '../../lib/config.ts'
import { Navbar } from './Navbar.tsx'

export function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <Link to="/" className="text-xl font-bold text-indigo-600">
          {APP_NAME}
        </Link>
        <Navbar />
      </div>
    </header>
  )
}
