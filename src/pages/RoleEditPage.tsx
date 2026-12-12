import { useNavigate, useParams } from 'react-router'
import { RoleForm } from '../components/roles/RoleForm.tsx'
import { DetailState } from '../components/ui/DetailState.tsx'
import { EmptyState } from '../components/ui/EmptyState.tsx'
import { PageTitle } from '../components/ui/PageTitle.tsx'
import { TextLink } from '../components/ui/TextLink.tsx'
import { useRole, useUpdateRole } from '../hooks/useRoles.ts'
import { isNotFound } from '../lib/http.ts'
import { parseId } from '../lib/routeParams.ts'
import type { Role } from '../schemas/role.ts'
import { useFlashStore } from '../stores/useFlashStore.ts'

export function RoleEditPage() {
  const id = parseId(useParams().id)
  const navigate = useNavigate()
  const { data, error, refetch } = useRole(id)
  const role = isNotFound(error) ? undefined : data
  const updateRole = useUpdateRole()
  const showFlash = useFlashStore((state) => state.showFlash)

  function renderForm(role: Role) {
    if (role.system) {
      return (
        <EmptyState title={`${role.name} es un rol del sistema`} action={<TextLink to="/roles">Volver a roles</TextLink>}>
          No se puede editar ni eliminar.
        </EmptyState>
      )
    }
    return (
      <RoleForm
        key={role.id}
        role={role}
        isPending={updateRole.isPending}
        submitLabel="Guardar cambios"
        onSubmit={(values, { onError }) =>
          updateRole.mutate(
            { id: role.id, values },
            {
              onSuccess: ({ name }) => {
                showFlash('success', `Se guardaron los cambios del rol ${name}.`)
                void navigate('/roles', { replace: true })
              },
              onError,
            },
          )
        }
      />
    )
  }

  return (
    <section className="max-w-xl space-y-6">
      <PageTitle>Editar rol</PageTitle>
      <h1 className="text-3xl break-words">{role ? `Editar el rol ${role.name}` : 'Editar rol'}</h1>
      {role ? (
        renderForm(role)
      ) : (
        <DetailState
          id={id}
          error={error}
          missingTitle="Este rol no existe"
          errorTitle="No se pudo cargar el rol"
          onRetry={() => void refetch()}
        />
      )}
    </section>
  )
}
