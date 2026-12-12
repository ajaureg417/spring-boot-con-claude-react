import { useLocation } from 'react-router'
import { formatShortDate } from '../../lib/dates.ts'
import type { ListReturnState } from '../../lib/listReturn.ts'
import type { User } from '../../schemas/user.ts'
import { DataTable, type Column, type Sort } from '../ui/DataTable.tsx'
import { TextLink } from '../ui/TextLink.tsx'
import { RoleBadge, UserStatusBadge } from './UserBadges.tsx'

type UserTableProps = {
  users: User[]
  currentEmail: string | undefined
  sort?: Sort
  onSortChange: (sort: Sort) => void
  isUpdating: boolean
}

export function UserTable({ users, currentEmail, sort, onSortChange, isUpdating }: UserTableProps) {
  const listState: ListReturnState = { listSearch: useLocation().search }

  const columns: Column<User>[] = [
    {
      key: 'email',
      header: 'Email',
      sortKey: 'email',
      render: ({ id, email }) => (
        <>
          <TextLink to={`/users/${id}`} state={listState}>
            {email}
          </TextLink>
          {email === currentEmail && <span className="text-muted"> (tú)</span>}
        </>
      ),
    },
    { key: 'role', header: 'Rol', sortKey: 'role', render: ({ role }) => <RoleBadge role={role} /> },
    {
      key: 'enabled',
      header: 'Estado',
      sortKey: 'enabled',
      render: ({ enabled }) => <UserStatusBadge enabled={enabled} />,
    },
    { key: 'createdAt', header: 'Alta', sortKey: 'createdAt', render: ({ createdAt }) => formatShortDate(createdAt) },
  ]

  return (
    <DataTable
      caption="Usuarios"
      columns={columns}
      rows={users}
      getRowKey={(user) => user.id}
      sort={sort}
      onSortChange={onSortChange}
      isUpdating={isUpdating}
    />
  )
}
