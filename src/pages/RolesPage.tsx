import { useRef } from 'react'
import { RoleTable } from '../components/roles/RoleTable.tsx'
import { ButtonLink } from '../components/ui/ButtonLink.tsx'
import { ConfirmDialog } from '../components/ui/ConfirmDialog.tsx'
import { ErrorState } from '../components/ui/ErrorState.tsx'
import { PageTitle } from '../components/ui/PageTitle.tsx'
import { Skeleton } from '../components/ui/Skeleton.tsx'
import { useConfirmDelete } from '../hooks/useConfirmDelete.ts'
import { useDeleteRole, useRoles } from '../hooks/useRoles.ts'
import type { Role } from '../schemas/role.ts'

export function RolesPage() {
  const { data: roles, error, refetch } = useRoles()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const deletion = useConfirmDelete<Role>(useDeleteRole(), {
    describe: ({ name }) => `el rol ${name}`,
    onGone: () => headingRef.current?.focus(),
  })

  return (
    <section className="space-y-6">
      <PageTitle>Roles</PageTitle>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 ref={headingRef} tabIndex={-1} className="text-3xl outline-none">
          Roles
        </h1>
        <ButtonLink to="/roles/new">Nuevo rol</ButtonLink>
      </div>
      {error && (
        <ErrorState
          title={roles ? 'No se pudo actualizar el listado' : 'No se pudieron cargar los roles'}
          message={error.message}
          onRetry={() => void refetch()}
        />
      )}
      {roles && <RoleTable roles={roles} onDelete={deletion.ask} />}
      {!roles && !error && <Skeleton rows={4} />}
      {deletion.item && (
        <ConfirmDialog
          title={`¿Eliminar el rol ${deletion.item.name}?`}
          confirmLabel="Eliminar rol"
          {...deletion.dialogProps}
        >
          <p>Ningún usuario lo tiene asignado. No se puede deshacer.</p>
        </ConfirmDialog>
      )}
    </section>
  )
}
