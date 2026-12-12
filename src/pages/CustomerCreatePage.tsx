import { useLocation, useNavigate } from 'react-router'
import { CustomerForm } from '../components/customers/CustomerForm.tsx'
import { PageTitle } from '../components/ui/PageTitle.tsx'
import { useCreateCustomer } from '../hooks/useCustomers.ts'
import { readListSearch } from '../lib/listReturn.ts'
import { useFlashStore } from '../stores/useFlashStore.ts'

export function CustomerCreatePage() {
  const navigate = useNavigate()
  const location = useLocation()
  const createCustomer = useCreateCustomer()
  const showFlash = useFlashStore((state) => state.showFlash)

  return (
    <section className="max-w-3xl space-y-6">
      <PageTitle>Nuevo cliente</PageTitle>
      <h1 className="text-3xl">Nuevo cliente</h1>
      <CustomerForm
        isPending={createCustomer.isPending}
        submitLabel="Crear cliente"
        cancelTo={{ pathname: '/customers', search: readListSearch(location.state) }}
        onSubmit={(values, { onError }) =>
          createCustomer.mutate(values, {
            onSuccess: (customer) => {
              showFlash('success', `Se creó el cliente ${customer.name} ${customer.lastName}.`)
              // replace: «atrás» no debe volver a un formulario ya enviado.
              void navigate(`/customers/${customer.id}`, { replace: true, state: location.state })
            },
            onError,
          })
        }
      />
    </section>
  )
}
