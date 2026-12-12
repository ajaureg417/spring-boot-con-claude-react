import { useLocation, useParams } from 'react-router'
import { CustomerDetails } from '../components/customers/CustomerDetails.tsx'
import { CustomerStatusBadge } from '../components/customers/CustomerStatusBadge.tsx'
import { ButtonLink } from '../components/ui/ButtonLink.tsx'
import { DetailState } from '../components/ui/DetailState.tsx'
import { TextLink } from '../components/ui/TextLink.tsx'
import { useCurrentUser } from '../hooks/useAuth.ts'
import { useCustomer } from '../hooks/useCustomers.ts'
import { isNotFound } from '../lib/http.ts'
import { readListSearch } from '../lib/listReturn.ts'
import { can } from '../lib/permissions.ts'
import { parseId } from '../lib/routeParams.ts'

export function CustomerDetailPage() {
  const id = parseId(useParams().id)
  const location = useLocation()
  const { data: user } = useCurrentUser()
  const { data, error, refetch } = useCustomer(id)
  // Si al actualizar resulta que ya no existe, no se siguen mostrando sus datos.
  const customer = isNotFound(error) ? undefined : data

  return (
    <section className="max-w-3xl space-y-6">
      <TextLink to={{ pathname: '/customers', search: readListSearch(location.state) }} className="inline-block">
        Volver a clientes
      </TextLink>
      {customer ? (
        <>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <h1 className="min-w-0 text-3xl break-words">
              {customer.name} {customer.lastName}
            </h1>
            <CustomerStatusBadge active={customer.active} />
          </div>
          <CustomerDetails customer={customer} />
          {can(user, 'CUSTOMERS_WRITE') && (
            <div className="flex flex-wrap gap-2">
              <ButtonLink to={`/customers/${customer.id}/edit`} state={location.state}>
                Editar
              </ButtonLink>
            </div>
          )}
        </>
      ) : (
        <>
          <h1 className="text-3xl">Cliente</h1>
          <DetailState
            id={id}
            error={error}
            missingTitle="Este cliente no existe"
            errorTitle="No se pudo cargar el cliente"
            onRetry={() => void refetch()}
          />
        </>
      )}
    </section>
  )
}
