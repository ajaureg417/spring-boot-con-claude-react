import { useLocation, useNavigate, useParams } from 'react-router'
import { CustomerForm } from '../components/customers/CustomerForm.tsx'
import { DetailState } from '../components/ui/DetailState.tsx'
import { PageTitle } from '../components/ui/PageTitle.tsx'
import { useCustomer, useUpdateCustomer } from '../hooks/useCustomers.ts'
import { parseId } from '../lib/routeParams.ts'
import { toCustomerFormValues } from '../schemas/customer.ts'
import { useFlashStore } from '../stores/useFlashStore.ts'

export function CustomerEditPage() {
  const id = parseId(useParams().id)
  const navigate = useNavigate()
  const location = useLocation()
  const { data: customer, error, refetch } = useCustomer(id)
  const updateCustomer = useUpdateCustomer()
  const showFlash = useFlashStore((state) => state.showFlash)

  return (
    <section className="max-w-3xl space-y-6">
      <PageTitle>Editar cliente</PageTitle>
      <h1 className="text-3xl">{customer ? `Editar a ${customer.name} ${customer.lastName}` : 'Editar cliente'}</h1>
      {customer ? (
        // key: al pasar a otro cliente, el formulario empieza de nuevo con sus datos.
        <CustomerForm
          key={customer.id}
          defaultValues={toCustomerFormValues(customer)}
          isPending={updateCustomer.isPending}
          submitLabel="Guardar cambios"
          cancelTo={`/customers/${customer.id}`}
          cancelState={location.state}
          onSubmit={(values, { onError }) =>
            updateCustomer.mutate(
              { id: customer.id, values },
              {
                onSuccess: ({ name, lastName }) => {
                  showFlash('success', `Se guardaron los cambios de ${name} ${lastName}.`)
                  void navigate(`/customers/${customer.id}`, { replace: true, state: location.state })
                },
                onError,
              },
            )
          }
        />
      ) : (
        <DetailState
          id={id}
          error={error}
          missingTitle="Este cliente no existe"
          errorTitle="No se pudo cargar el cliente"
          onRetry={() => void refetch()}
        />
      )}
    </section>
  )
}
