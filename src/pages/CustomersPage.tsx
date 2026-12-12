import { useRef } from 'react'
import { useLocation } from 'react-router'
import { CustomerFilters } from '../components/customers/CustomerFilters.tsx'
import { CustomerTable } from '../components/customers/CustomerTable.tsx'
import { DeleteCustomerDialog } from '../components/customers/DeleteCustomerDialog.tsx'
import { FilterSidebar } from '../components/layout/FilterSidebar.tsx'
import { ButtonLink } from '../components/ui/ButtonLink.tsx'
import { EmptyState } from '../components/ui/EmptyState.tsx'
import { ListResults } from '../components/ui/ListResults.tsx'
import { PageTitle } from '../components/ui/PageTitle.tsx'
import { useCurrentUser } from '../hooks/useAuth.ts'
import { useConfirmDelete } from '../hooks/useConfirmDelete.ts'
import { useCustomerFilters } from '../hooks/useCustomerFilters.ts'
import { useCustomers, useDeleteCustomer } from '../hooks/useCustomers.ts'
import type { ListReturnState } from '../lib/listReturn.ts'
import { can } from '../lib/permissions.ts'
import { hasInvertedRange, type Customer } from '../schemas/customer.ts'

const LABELS = {
  loadError: 'No se pudieron cargar los clientes',
  noMatches: 'Ningún cliente cumple estos filtros',
  empty: 'Todavía no hay clientes',
}

export function CustomersPage() {
  const listState: ListReturnState = { listSearch: useLocation().search }
  const { data: user } = useCurrentUser()
  const { filters, query, activeCount, setFilters, clearFilters, setSort, setPage, setSize, getPageSearch } =
    useCustomerFilters()
  const { data, error, isPlaceholderData, refetch } = useCustomers(query)

  const headingRef = useRef<HTMLHeadingElement>(null)
  const deletion = useConfirmDelete<Customer>(useDeleteCustomer(), {
    describe: ({ name, lastName }) => `el cliente ${name} ${lastName}`,
    onGone: () => headingRef.current?.focus(),
  })
  const canWrite = can(user, 'CUSTOMERS_WRITE')

  return (
    <section className="space-y-6">
      <PageTitle>Clientes</PageTitle>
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
        {hasInvertedRange(query) ? (
          <EmptyState title="Revisa las fechas">«Desde» no puede ser posterior a «Hasta».</EmptyState>
        ) : (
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
            {(customers) => (
              <CustomerTable
                customers={customers}
                sort={query.sort}
                onSortChange={setSort}
                isUpdating={isPlaceholderData}
                onDelete={canWrite ? deletion.ask : undefined}
              />
            )}
          </ListResults>
        )}
      </FilterSidebar>
      {deletion.item && <DeleteCustomerDialog customer={deletion.item} {...deletion.dialogProps} />}
    </section>
  )
}
