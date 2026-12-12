import { Link, useLocation, useParams } from 'react-router'
import { CustomerDetails } from '../components/customers/CustomerDetails.tsx'
import { CustomerStatusBadge } from '../components/customers/CustomerStatusBadge.tsx'
import { EmptyState } from '../components/ui/EmptyState.tsx'
import { ErrorState } from '../components/ui/ErrorState.tsx'
import { Skeleton } from '../components/ui/Skeleton.tsx'
import { useCustomer } from '../hooks/useCustomers.ts'
import { HttpError } from '../lib/http.ts'
import { readListSearch } from '../lib/listReturn.ts'
import { parseId } from '../lib/routeParams.ts'

export function CustomerDetailPage() {
  const id = parseId(useParams().id)
  const location = useLocation()
  const { data: customer, error, refetch } = useCustomer(id)
  const isMissing = id === undefined || (error instanceof HttpError && error.status === 404)

  function renderCustomer() {
    if (isMissing) {
      return <EmptyState title="Este cliente no existe">Puede que lo hayan eliminado o que la dirección esté mal.</EmptyState>
    }
    if (customer) return <CustomerDetails customer={customer} />
    if (error) {
      return (
        <ErrorState title="No se pudo cargar el cliente" message={error.message} onRetry={() => void refetch()} />
      )
    }
    return <Skeleton rows={7} />
  }

  return (
    <section className="max-w-3xl space-y-6">
      <Link
        to={{ pathname: '/customers', search: readListSearch(location.state) }}
        className="inline-block font-medium text-petrol underline underline-offset-4 hover:text-petrol-dark"
      >
        Volver a clientes
      </Link>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="min-w-0 text-3xl break-words">
          {customer && !isMissing ? `${customer.name} ${customer.lastName}` : 'Cliente'}
        </h1>
        {customer && !isMissing && <CustomerStatusBadge active={customer.active} />}
      </div>
      {renderCustomer()}
    </section>
  )
}
