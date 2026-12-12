import { useLocation, useParams } from 'react-router'
import { ButtonLink } from '../components/ui/ButtonLink.tsx'
import { Detail, DetailList } from '../components/ui/DetailList.tsx'
import { DetailState } from '../components/ui/DetailState.tsx'
import { TextLink } from '../components/ui/TextLink.tsx'
import { RoleBadge, UserStatusBadge } from '../components/users/UserBadges.tsx'
import { useUser } from '../hooks/useUsers.ts'
import { formatDateTime } from '../lib/dates.ts'
import { isNotFound } from '../lib/http.ts'
import { readListSearch } from '../lib/listReturn.ts'
import { parseId } from '../lib/routeParams.ts'

export function UserDetailPage() {
  const id = parseId(useParams().id)
  const location = useLocation()
  const { data, error, refetch } = useUser(id)
  const user = isNotFound(error) ? undefined : data
  const listPath = { pathname: '/users', search: readListSearch(location.state) }

  return (
    <section className="max-w-3xl space-y-6">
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
          </div>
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
    </section>
  )
}
