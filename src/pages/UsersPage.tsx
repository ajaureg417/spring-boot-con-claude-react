import { useRef } from 'react'
import { useLocation } from 'react-router'
import { FilterSidebar } from '../components/layout/FilterSidebar.tsx'
import { ButtonLink } from '../components/ui/ButtonLink.tsx'
import { ListResults } from '../components/ui/ListResults.tsx'
import { PageTitle } from '../components/ui/PageTitle.tsx'
import { DeleteUserDialog } from '../components/users/DeleteUserDialog.tsx'
import { UserFilters } from '../components/users/UserFilters.tsx'
import { UserTable } from '../components/users/UserTable.tsx'
import { useCurrentUser } from '../hooks/useAuth.ts'
import { useConfirmDelete } from '../hooks/useConfirmDelete.ts'
import { useRoleNames } from '../hooks/useRoles.ts'
import { useUserFilters } from '../hooks/useUserFilters.ts'
import { useDeleteUser, useUserProtection, useUsers } from '../hooks/useUsers.ts'
import type { ListReturnState } from '../lib/listReturn.ts'
import type { User } from '../schemas/user.ts'

const LABELS = {
  loadError: 'No se pudieron cargar los usuarios',
  noMatches: 'Ningún usuario cumple estos filtros',
  empty: 'Todavía no hay usuarios',
}

export function UsersPage() {
  const listState: ListReturnState = { listSearch: useLocation().search }
  const { data: currentUser } = useCurrentUser()
  const { filters, query, activeCount, setFilters, clearFilters, setSort, setPage, setSize, getPageSearch } =
    useUserFilters()
  const { data, error, isPlaceholderData, refetch } = useUsers(query)
  const getProtection = useUserProtection()
  const roleNames = useRoleNames()

  const headingRef = useRef<HTMLHeadingElement>(null)
  const deletion = useConfirmDelete<User>(useDeleteUser(), {
    describe: ({ email }) => `el usuario ${email}`,
    onGone: () => headingRef.current?.focus(),
  })

  return (
    <section className="space-y-6">
      <PageTitle>Usuarios</PageTitle>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 ref={headingRef} tabIndex={-1} className="text-3xl outline-none">
          Usuarios
        </h1>
        <ButtonLink to="/users/new" state={listState}>
          Nuevo usuario
        </ButtonLink>
      </div>
      <FilterSidebar
        filters={<UserFilters roleNames={roleNames} filters={filters} onChange={setFilters} />}
        activeCount={activeCount}
        onClear={clearFilters}
      >
        <ListResults
          data={data}
          error={error}
          isUpdating={isPlaceholderData}
          onRetry={() => void refetch()}
          query={query}
          activeFilterCount={activeCount}
          onClearFilters={clearFilters}
          onPageChange={setPage}
          onSizeChange={setSize}
          getPageSearch={getPageSearch}
          labels={LABELS}
        >
          {(users) => (
            <UserTable
              users={users}
              currentEmail={currentUser?.email}
              sort={query.sort}
              onSortChange={setSort}
              isUpdating={isPlaceholderData}
              getProtection={getProtection}
              onDelete={deletion.ask}
            />
          )}
        </ListResults>
      </FilterSidebar>
      {deletion.item && <DeleteUserDialog user={deletion.item} {...deletion.dialogProps} />}
    </section>
  )
}
