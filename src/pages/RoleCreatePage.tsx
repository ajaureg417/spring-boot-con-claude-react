import { useNavigate } from 'react-router'
import { RoleForm } from '../components/roles/RoleForm.tsx'
import { useCreateRole } from '../hooks/useRoles.ts'
import { useFlashStore } from '../stores/useFlashStore.ts'

export function RoleCreatePage() {
  const navigate = useNavigate()
  const createRole = useCreateRole()
  const showFlash = useFlashStore((state) => state.showFlash)

  return (
    <section className="max-w-xl space-y-6">
      <h1 className="text-3xl">Nuevo rol</h1>
      <RoleForm
        isPending={createRole.isPending}
        submitLabel="Crear rol"
        onSubmit={(values, { onError }) =>
          createRole.mutate(values, {
            onSuccess: ({ name }) => {
              showFlash('success', `Se creó el rol ${name}.`)
              void navigate('/roles', { replace: true })
            },
            onError,
          })
        }
      />
    </section>
  )
}
