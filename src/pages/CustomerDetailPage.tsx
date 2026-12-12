import { useLocation, useNavigate, useParams } from 'react-router'
import { CustomerDetails } from '../components/customers/CustomerDetails.tsx'
import { CustomerStatusBadge } from '../components/customers/CustomerStatusBadge.tsx'
import { DeleteCustomerDialog } from '../components/customers/DeleteCustomerDialog.tsx'
import { Button } from '../components/ui/Button.tsx'
import { ButtonLink } from '../components/ui/ButtonLink.tsx'
import { DetailState } from '../components/ui/DetailState.tsx'
import { PageTitle } from '../components/ui/PageTitle.tsx'
import { TextLink } from '../components/ui/TextLink.tsx'
import { useCurrentUser } from '../hooks/useAuth.ts'
import { useConfirmDelete } from '../hooks/useConfirmDelete.ts'
import { useCustomer, useDeleteCustomer } from '../hooks/useCustomers.ts'
import { isNotFound } from '../lib/http.ts'
import { readListSearch } from '../lib/listReturn.ts'
import { can } from '../lib/permissions.ts'
import { parseId } from '../lib/routeParams.ts'
import type { Customer } from '../schemas/customer.ts'

export function CustomerDetailPage() {
  const id = parseId(useParams().id)
  const location = useLocation()
  const { data: user } = useCurrentUser()
  const { data, error, refetch } = useCustomer(id)
  // Si al actualizar resulta que ya no existe, no se siguen mostrando sus datos.
  const customer = isNotFound(error) ? undefined : data

  const navigate = useNavigate()
  const listPath = { pathname: '/customers', search: readListSearch(location.state) }
  const deletion = useConfirmDelete<Customer>(useDeleteCustomer(), {
    describe: ({ name, lastName }) => `el cliente ${name} ${lastName}`,
    onGone: () => void navigate(listPath, { replace: true }),
  })

  return (
    <section className="max-w-3xl space-y-6">
      <PageTitle>{customer ? `${customer.name} ${customer.lastName}` : 'Cliente'}</PageTitle>
      <TextLink to={listPath} className="inline-block">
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
              <Button variant="danger" onClick={() => deletion.ask(customer)}>
                Eliminar
              </Button>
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
      {deletion.item && <DeleteCustomerDialog customer={deletion.item} {...deletion.dialogProps} />}
    </section>
  )
}
