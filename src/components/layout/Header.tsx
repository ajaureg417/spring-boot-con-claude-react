import { Link } from 'react-router'
import { useCurrentUser, useLogout } from '../../hooks/useAuth.ts'
import { APP_NAME } from '../../lib/config.ts'
import { useFlashStore } from '../../stores/useFlashStore.ts'
import { Navbar } from './Navbar.tsx'
import { UserMenu } from './UserMenu.tsx'

export function Header() {
  const { data: user } = useCurrentUser()
  const logout = useLogout()
  const showFlash = useFlashStore((state) => state.showFlash)

  function handleLogout() {
    logout.mutate(undefined, { onError: (error) => showFlash('error', `No se cerró la sesión. ${error.message}`) })
  }

  return (
    <header className="bg-ink text-surface">
      <div className="flex items-center justify-between gap-6 px-4 pt-4 pb-3 sm:px-6">
        <Link to="/" className="rounded-sm text-xl font-bold font-stretch-expanded outline-surface">
          {APP_NAME}
        </Link>
        {user && <UserMenu user={user} isLoggingOut={logout.isPending} onLogout={handleLogout} />}
      </div>
      <Navbar user={user} />
    </header>
  )
}
