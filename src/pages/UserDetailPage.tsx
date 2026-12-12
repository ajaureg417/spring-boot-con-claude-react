import { useLocation, useNavigate, useParams } from 'react-router'
import { Button } from '../components/ui/Button.tsx'
import { ButtonLink } from '../components/ui/ButtonLink.tsx'
import { Detail, DetailList } from '../components/ui/DetailList.tsx'
import { DetailState } from '../components/ui/DetailState.tsx'
import { PageTitle } from '../components/ui/PageTitle.tsx'
import { TextLink } from '../components/ui/TextLink.tsx'
import { DeleteUserDialog } from '../components/users/DeleteUserDialog.tsx'
import { RoleBadge, UserStatusBadge } from '../components/users/UserBadges.tsx'
import { useConfirmDelete } from '../hooks/useConfirmDelete.ts'
import { useDeleteUser, useUser, useUserProtection } from '../hooks/useUsers.ts'
import { formatDateTime } from '../lib/dates.ts'
import { isNotFound } from '../lib/http.ts'
import { readListSearch } from '../lib/listReturn.ts'
import { parseId } from '../lib/routeParams.ts'
import type { User } from '../schemas/user.ts'

export function UserDetailPage() {
  const id = parseId(useParams().id)
  const location = useLocation()
  const { data, error, refetch } = useUser(id)
  const user = isNotFound(error) ? undefined : data
  const listPath = { pathname: '/users', search: readListSearch(location.state) }

  const navigate = useNavigate()
  const getProtection = useUserProtection()
  const blockedReason = user && getProtection(user)
  const deletion = useConfirmDelete<User>(useDeleteUser(), {
    describe: ({ email }) => `el usuario ${email}`,
    onGone: () => void navigate(listPath, { replace: true }),
  })

  return (
    <section className="max-w-3xl space-y-6">
      <PageTitle>{user ? user.email : 'Usuario'}</PageTitle>
      <TextLink to={listPath} className="inline-block">
        Volver a usuarios
      </TextLink>
      {user ? (
        <>
          <h1 className="text-3xl break-words">{user.email}</h1>
          <DetailList>
            <Detail label="Rol">
              <RoleBadge role={user.role} />
            </Detail>
            <Detail label="Estado">
              <UserStatusBadge enabled={user.enabled} />
            </Detail>
            <Detail label="Alta">{formatDateTime(user.createdAt)}</Detail>
            <Detail label="Última edición">
              {user.updatedAt ? formatDateTime(user.updatedAt) : 'Nunca se editó'}
            </Detail>
          </DetailList>
          <div className="flex flex-wrap gap-2">
            <ButtonLink to={`/users/${user.id}/edit`} state={location.state}>
              Editar
            </ButtonLink>
            <Button
              variant="danger"
              aria-disabled={blockedReason !== undefined}
              aria-describedby={blockedReason && 'protection-reason'}
              onClick={() => !blockedReason && deletion.ask(user)}
            >
              Eliminar
            </Button>
          </div>
          {blockedReason && (
            <p id="protection-reason" className="text-muted">
              {blockedReason}
            </p>
          )}
        </>
      ) : (
        <>
          <h1 className="text-3xl">Usuario</h1>
          <DetailState
            id={id}
            error={error}
            missingTitle="Este usuario no existe"
            errorTitle="No se pudo cargar el usuario"
            onRetry={() => void refetch()}
          />
        </>
      )}
      {deletion.item && <DeleteUserDialog user={deletion.item} {...deletion.dialogProps} />}
    </section>
  )
}
