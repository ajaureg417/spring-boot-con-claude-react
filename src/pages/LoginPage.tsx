import { Navigate, useLocation } from 'react-router'
import { LoginForm } from '../components/auth/LoginForm.tsx'
import { PageTitle } from '../components/ui/PageTitle.tsx'
import { useCurrentUser, useLogin } from '../hooks/useAuth.ts'
import { APP_NAME } from '../lib/config.ts'
import { readLoginState } from '../lib/loginRedirect.ts'

export function LoginPage() {
  const { data: user, isPending } = useCurrentUser()
  const login = useLogin()
  const loginState = readLoginState(useLocation().state)

  // También cubre el final del login: al cambiar la sesión, se vuelve a la página pedida.
  if (user) return <Navigate to={loginState?.from ?? '/'} replace />

  return (
    <main className="grid min-h-screen place-items-center bg-ink px-4 py-10">
      <PageTitle>Iniciar sesión</PageTitle>
      <div className="w-full max-w-sm">
        <p className="mb-8 text-3xl font-bold font-stretch-expanded text-surface">{APP_NAME}</p>
        <h1 className="inline-block rounded-t-lg bg-canvas px-5 pt-3 pb-1 text-lg">Iniciar sesión</h1>
        <div className="rounded-lg rounded-tl-none bg-canvas p-5">
          {isPending ? (
            <p role="status" className="text-muted">
              Cargando…
            </p>
          ) : (
            <>
              {loginState?.isExpired && (
                <p role="status" className="mb-5 rounded-md bg-petrol-soft px-3 py-2">
                  Tu sesión venció. Vuelve a entrar para seguir donde estabas.
                </p>
              )}
              <LoginForm isPending={login.isPending} onSubmit={login.mutate} />
            </>
          )}
        </div>
      </div>
    </main>
  )
}
