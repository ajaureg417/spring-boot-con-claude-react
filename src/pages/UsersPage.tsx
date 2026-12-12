import { useLocation } from 'react-router'
import { FilterSidebar } from '../components/layout/FilterSidebar.tsx'
import { ButtonLink } from '../components/ui/ButtonLink.tsx'
import { ListResults } from '../components/ui/ListResults.tsx'
import { UserFilters } from '../components/users/UserFilters.tsx'
import { UserTable } from '../components/users/UserTable.tsx'
import { useCurrentUser } from '../hooks/useAuth.ts'
import { useUserFilters } from '../hooks/useUserFilters.ts'
import { useUsers } from '../hooks/useUsers.ts'
import type { ListReturnState } from '../lib/listReturn.ts'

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

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl">Usuarios</h1>
        <ButtonLink to="/users/new" state={listState}>
          Nuevo usuario
        </ButtonLink>
      </div>
      <FilterSidebar
        filters={<UserFilters filters={filters} onChange={setFilters} />}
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
            />
          )}
        </ListResults>
      </FilterSidebar>
    </section>
  )
}
