import { describePermissions } from '../../lib/rolePermissions.ts'
import type { Role } from '../../schemas/role.ts'
import { Badge } from '../ui/Badge.tsx'
import { DataTable, type Column } from '../ui/DataTable.tsx'
import { RowActions } from '../ui/RowActions.tsx'
import { TextLink } from '../ui/TextLink.tsx'

type RoleTableProps = {
  roles: Role[]
  onDelete: (role: Role) => void
}

export function RoleTable({ roles, onDelete }: RoleTableProps) {
  const columns: Column<Role>[] = [
    { key: 'name', header: 'Nombre', render: ({ name }) => <span className="font-medium">{name}</span> },
    {
      key: 'description',
      header: 'Descripción',
      render: ({ description }) => (
        <span className="block max-w-80 min-w-40 whitespace-normal">
          {description ?? <span className="text-muted">Sin descripción</span>}
        </span>
      ),
    },
    {
      key: 'permissions',
      header: 'Permisos',
      render: ({ permissions }) => describePermissions(permissions).map((text) => <p key={text}>{text}</p>),
    },
    {
      key: 'userCount',
      header: 'Usuarios',
      align: 'right',
      render: ({ name, userCount }) =>
        userCount === 0 ? (
          userCount
        ) : (
          <TextLink to={`/users?role=${name}`} aria-label={`Ver los usuarios con el rol ${name}: ${userCount}`}>
            {userCount}
          </TextLink>
        ),
    },
    {
      key: 'actions',
      header: <span className="sr-only">Acciones</span>,
      isPinned: true,
      render: (role) =>
        role.system ? (
          <Badge>Del sistema</Badge>
        ) : (
          <RowActions
            editLabel={`Editar el rol ${role.name}`}
            editTo={`/roles/${role.id}/edit`}
            deleteLabel={`Eliminar el rol ${role.name}`}
            onDelete={() => onDelete(role)}
            deleteBlockedReason={
              role.userCount > 0 ? 'Hay usuarios con este rol: asígnales otro antes de eliminarlo.' : undefined
            }
          />
        ),
    },
  ]

  return <DataTable caption="Roles" columns={columns} rows={roles} getRowKey={(role) => role.id} />
}
