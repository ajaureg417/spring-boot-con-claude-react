import { Navigate } from 'react-router'
import { CustomerTable } from '../components/customers/CustomerTable.tsx'
import { Button } from '../components/ui/Button.tsx'
import { EmptyState } from '../components/ui/EmptyState.tsx'
import { ErrorState } from '../components/ui/ErrorState.tsx'
import { Pagination } from '../components/ui/Pagination.tsx'
import { Skeleton } from '../components/ui/Skeleton.tsx'
import { useCustomerFilters } from '../hooks/useCustomerFilters.ts'
import { useCustomers } from '../hooks/useCustomers.ts'

export function CustomersPage() {
  const { query, activeCount, clearFilters, setSort, setPage, setSize, getPageSearch } = useCustomerFilters()
  const { data, error, isPending, isPlaceholderData, refetch } = useCustomers(query)

  // La página pedida ya no existe: se pasa a la última.
  const isPastEnd = data !== undefined && !isPlaceholderData && data.page.totalPages > 0 && query.page > data.page.totalPages
  const isEmpty = data?.page.totalElements === 0

  return (
    <section className="space-y-6">
      <h1 className="text-3xl">Clientes</h1>

      {isPastEnd && <Navigate to={{ search: getPageSearch(data.page.totalPages) }} replace />}
      {(isPending || isPastEnd) && <Skeleton rows={query.size} />}

      {error && (
        <ErrorState title="No se pudieron cargar los clientes" message={error.message} onRetry={() => void refetch()} />
      )}

      {isEmpty && activeCount > 0 && (
        <EmptyState
          title="Ningún cliente cumple estos filtros"
          action={
            <Button variant="secondary" onClick={clearFilters}>
              Limpiar filtros
            </Button>
          }
        >
          Cambia o quita alguno para ver más resultados.
        </EmptyState>
      )}
      {isEmpty && activeCount === 0 && <EmptyState title="Todavía no hay clientes" />}

      {data && !isEmpty && !isPastEnd && (
        <div className="space-y-4">
          <CustomerTable
            customers={data.content}
            sort={query.sort}
            onSortChange={setSort}
            isUpdating={isPlaceholderData}
          />
          <Pagination page={data.page} onPageChange={setPage} onSizeChange={setSize} />
        </div>
      )}
    </section>
  )
}
