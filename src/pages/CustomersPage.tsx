import { useRef } from 'react'
import { Navigate, useLocation } from 'react-router'
import { CustomerFilters } from '../components/customers/CustomerFilters.tsx'
import { CustomerTable } from '../components/customers/CustomerTable.tsx'
import { DeleteCustomerDialog } from '../components/customers/DeleteCustomerDialog.tsx'
import { FilterSidebar } from '../components/layout/FilterSidebar.tsx'
import { Button } from '../components/ui/Button.tsx'
import { ButtonLink } from '../components/ui/ButtonLink.tsx'
import { EmptyState } from '../components/ui/EmptyState.tsx'
import { ErrorState } from '../components/ui/ErrorState.tsx'
import { Pagination } from '../components/ui/Pagination.tsx'
import { Skeleton } from '../components/ui/Skeleton.tsx'
import { useCurrentUser } from '../hooks/useAuth.ts'
import { useConfirmDelete } from '../hooks/useConfirmDelete.ts'
import { useCustomerFilters } from '../hooks/useCustomerFilters.ts'
import { useCustomers, useDeleteCustomer } from '../hooks/useCustomers.ts'
import type { ListReturnState } from '../lib/listReturn.ts'
import { can } from '../lib/permissions.ts'
import { hasInvertedRange, type Customer } from '../schemas/customer.ts'

export function CustomersPage() {
  const listState: ListReturnState = { listSearch: useLocation().search }
  const { data: user } = useCurrentUser()
  const { filters, query, activeCount, setFilters, clearFilters, setSort, setPage, setSize, getPageSearch } =
    useCustomerFilters()
  const { data, error, isPending, isPlaceholderData, refetch } = useCustomers(query)

  const headingRef = useRef<HTMLHeadingElement>(null)
  const deletion = useConfirmDelete<Customer>(useDeleteCustomer(), {
    describe: ({ name, lastName }) => `el cliente ${name} ${lastName}`,
    onGone: () => headingRef.current?.focus(),
  })
  const canWrite = can(user, 'CUSTOMERS_WRITE')

  function renderResults() {
    if (hasInvertedRange(query)) {
      return <EmptyState title="Revisa las fechas">«Desde» no puede ser posterior a «Hasta».</EmptyState>
    }
    if (isPending) return <Skeleton rows={query.size} />
    if (!data) {
      return (
        <ErrorState
          title="No se pudieron cargar los clientes"
          message={error.message}
          onRetry={() => void refetch()}
        />
      )
    }

    const { totalElements, totalPages } = data.page
    if (totalElements === 0 && activeCount > 0) {
      return (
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
      )
    }
    if (totalElements === 0) return <EmptyState title="Todavía no hay clientes" />

    // La página pedida ya no existe: se pasa a la última.
    if (!isPlaceholderData && query.page > totalPages) {
      return (
        <>
          <Navigate to={{ search: getPageSearch(totalPages) }} replace />
          <Skeleton rows={query.size} />
        </>
      )
    }

    return (
      <div className="space-y-4">
        {error && (
          <ErrorState
            title="No se pudo actualizar el listado"
            message={error.message}
            onRetry={() => void refetch()}
          />
        )}
        <CustomerTable
          customers={data.content}
          sort={query.sort}
          onSortChange={setSort}
          isUpdating={isPlaceholderData}
          onDelete={canWrite ? deletion.ask : undefined}
        />
        <Pagination page={data.page} onPageChange={setPage} onSizeChange={setSize} />
      </div>
    )
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 ref={headingRef} tabIndex={-1} className="text-3xl outline-none">
          Clientes
        </h1>
        {canWrite && (
          <ButtonLink to="/customers/new" state={listState}>
            Nuevo cliente
          </ButtonLink>
        )}
      </div>
      <FilterSidebar
        filters={<CustomerFilters filters={filters} onChange={setFilters} />}
        activeCount={activeCount}
        onClear={clearFilters}
      >
        {renderResults()}
      </FilterSidebar>
      {deletion.item && <DeleteCustomerDialog customer={deletion.item} {...deletion.dialogProps} />}
    </section>
  )
}
