import { useLocation, useNavigate } from 'react-router'
import { PageTitle } from '../components/ui/PageTitle.tsx'
import { UserForm } from '../components/users/UserForm.tsx'
import { useRoleNames } from '../hooks/useRoles.ts'
import { useCreateUser } from '../hooks/useUsers.ts'
import { readListSearch } from '../lib/listReturn.ts'
import { useFlashStore } from '../stores/useFlashStore.ts'

export function UserCreatePage() {
  const navigate = useNavigate()
  const location = useLocation()
  const createUser = useCreateUser()
  const roleNames = useRoleNames()
  const showFlash = useFlashStore((state) => state.showFlash)

  return (
    <section className="max-w-xl space-y-6">
      <PageTitle>Nuevo usuario</PageTitle>
      <h1 className="text-3xl">Nuevo usuario</h1>
      <UserForm
        roleNames={roleNames}
        isPending={createUser.isPending}
        submitLabel="Crear usuario"
        cancelTo={{ pathname: '/users', search: readListSearch(location.state) }}
        onSubmit={(values, { onError }) =>
          createUser.mutate(values, {
            onSuccess: (user) => {
              showFlash('success', `Se creó el usuario ${user.email}.`)
              void navigate(`/users/${user.id}`, { replace: true, state: location.state })
            },
            onError,
          })
        }
      />
    </section>
  )
}
