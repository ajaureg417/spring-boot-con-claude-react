import { useState } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router'
import { useCurrentUser } from '../../hooks/useAuth.ts'
import type { LoginState } from '../../lib/loginRedirect.ts'
import { useLogoutStore } from '../../stores/useLogoutStore.ts'
import { ErrorState } from '../ui/ErrorState.tsx'
import { PageTitle } from '../ui/PageTitle.tsx'

export function RequireAuth() {
  const { data: user, error, refetch } = useCurrentUser()
  const { pathname, search, hash } = useLocation()
  const hasLoggedOut = useLogoutStore((state) => state.hasLoggedOut)

  // Si hubo un usuario y ya no está, la sesión venció mientras usaba la aplicación.
  const [hadUser, setHadUser] = useState(false)
  if (user && !hadUser) setHadUser(true)

  if (user) return <Outlet />

  if (user === null) {
    // Quien salió a propósito empieza de cero: puede que entre otra persona.
    if (hasLoggedOut) return <Navigate to="/login" replace />

    const state: LoginState = { from: { pathname, search, hash }, isExpired: hadUser }
    return <Navigate to="/login" replace state={state} />
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <PageTitle>Cargando</PageTitle>
      {error ? (
        <ErrorState title="No se pudo comprobar tu sesión" message={error.message} onRetry={() => void refetch()} />
      ) : (
        <p role="status" className="text-muted">
          Cargando…
        </p>
      )}
    </main>
  )
}
