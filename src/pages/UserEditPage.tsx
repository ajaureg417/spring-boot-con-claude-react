import { useState } from 'react'
import { flushSync } from 'react-dom'
import { useLocation, useNavigate, useParams } from 'react-router'
import { ConfirmDialog } from '../components/ui/ConfirmDialog.tsx'
import { DetailState } from '../components/ui/DetailState.tsx'
import { PageTitle } from '../components/ui/PageTitle.tsx'
import { UserForm } from '../components/users/UserForm.tsx'
import { useCurrentUser, useLogout } from '../hooks/useAuth.ts'
import { useRoleNames } from '../hooks/useRoles.ts'
import { useUpdateUser, useUser, useUserProtection } from '../hooks/useUsers.ts'
import { isNotFound } from '../lib/http.ts'
import { parseId } from '../lib/routeParams.ts'
import type { User, UserFormValues } from '../schemas/user.ts'
import { useFlashStore } from '../stores/useFlashStore.ts'

type Submission = {
  user: User
  values: UserFormValues
  onError: (error: Error) => void
}

export function UserEditPage() {
  const id = parseId(useParams().id)
  const navigate = useNavigate()
  const location = useLocation()
  const { data: currentUser } = useCurrentUser()
  const { data, error, refetch } = useUser(id)
  const user = isNotFound(error) ? undefined : data
  const getProtection = useUserProtection()
  const updateUser = useUpdateUser()
  const roleNames = useRoleNames()
  const logout = useLogout()
  const showFlash = useFlashStore((state) => state.showFlash)
  const [toConfirm, setToConfirm] = useState<Submission | null>(null)

  // El token lleva el email, y cambiar la contraseña cierra las sesiones en el backend.
  const endsOwnSession = ({ user, values }: Submission) =>
    user.email === currentUser?.email && (values.email !== user.email || values.password !== '')

  function save(submission: Submission) {
    const { user, values, onError } = submission
    const closesSession = endsOwnSession(submission)
    updateUser.mutate(
      { id: user.id, values },
      {
        onSuccess: (saved) => {
          showFlash('success', `Se guardaron los cambios de ${saved.email}.`)
          if (closesSession) {
            setToConfirm(null)
            logout.mutate(undefined, {
              onError: () => showFlash('error', 'No se pudo cerrar tu sesión. Ciérrala y vuelve a entrar.'),
            })
            return
          }
          void navigate(`/users/${user.id}`, { replace: true, state: location.state })
        },
        onError: (error) => {
          // flushSync: con el modal abierto, el campo con error no puede recibir el foco.
          flushSync(() => setToConfirm(null))
          onError(error)
        },
      },
    )
  }

  function handleSubmit(submission: Submission) {
    const losesAdmin = submission.user.role === 'ADMIN' && submission.values.role !== 'ADMIN'
    if (losesAdmin || endsOwnSession(submission)) setToConfirm(submission)
    else save(submission)
  }

  return (
    <section className="max-w-xl space-y-6">
      <PageTitle>Editar usuario</PageTitle>
      <h1 className="text-3xl break-words">{user ? `Editar a ${user.email}` : 'Editar usuario'}</h1>
      {user ? (
        <UserForm
          key={user.id}
          user={user}
          roleNames={roleNames}
          protectionReason={getProtection(user)}
          isPending={updateUser.isPending || logout.isPending}
          submitLabel="Guardar cambios"
          cancelTo={`/users/${user.id}`}
          cancelState={location.state}
          onSubmit={(values, { onError }) => handleSubmit({ user, values, onError })}
        />
      ) : (
        <DetailState
          id={id}
          error={error}
          missingTitle="Este usuario no existe"
          errorTitle="No se pudo cargar el usuario"
          onRetry={() => void refetch()}
        />
      )}
      {toConfirm && (
        <ConfirmDialog
          title={endsOwnSession(toConfirm) ? '¿Guardar y cerrar tu sesión?' : `¿Quitar el rol ADMIN a ${toConfirm.user.email}?`}
          confirmLabel={endsOwnSession(toConfirm) ? 'Guardar y salir' : 'Quitar el rol'}
          isPending={updateUser.isPending}
          onConfirm={() => save(toConfirm)}
          onCancel={() => setToConfirm(null)}
        >
          {endsOwnSession(toConfirm) ? (
            <p>Cambiaste tu email o tu contraseña. Al guardar, tendrás que volver a entrar con los datos nuevos.</p>
          ) : (
            <p>Dejará de administrar usuarios y roles. Si tiene la sesión abierta, puede conservar el acceso hasta 15 minutos.</p>
          )}
        </ConfirmDialog>
      )}
    </section>
  )
}
