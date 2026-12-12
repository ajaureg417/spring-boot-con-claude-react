import { useLocation } from 'react-router'
import { formatShortDate } from '../../lib/dates.ts'
import type { ListReturnState } from '../../lib/listReturn.ts'
import type { Customer } from '../../schemas/customer.ts'
import { DataTable, type Column, type Sort } from '../ui/DataTable.tsx'
import { RowActions } from '../ui/RowActions.tsx'
import { TextLink } from '../ui/TextLink.tsx'
import { CustomerStatusBadge } from './CustomerStatusBadge.tsx'

type CustomerTableProps = {
  customers: Customer[]
  sort?: Sort
  onSortChange: (sort: Sort) => void
  isUpdating: boolean
  /** Sin él no hay columna de acciones: el usuario solo puede leer. */
  onDelete?: (customer: Customer) => void
}

// Un registro antiguo puede no tener todos los datos.
const NO_DATA = <span className="text-muted">Sin dato</span>

const COLUMNS: Column<Customer>[] = [
  { key: 'name', header: 'Nombre', sortKey: 'name', render: (customer) => <NameLink customer={customer} /> },
  { key: 'lastName', header: 'Apellido', sortKey: 'lastName', render: ({ lastName }) => lastName },
  { key: 'email', header: 'Email', sortKey: 'email', render: ({ email }) => email },
  { key: 'city', header: 'Ciudad', sortKey: 'city', render: ({ city }) => city || NO_DATA },
  {
    key: 'birthDate',
    header: 'Nacimiento',
    sortKey: 'birthDate',
    render: ({ birthDate }) => (birthDate ? formatShortDate(birthDate) : NO_DATA),
  },
  {
    key: 'active',
    header: 'Estado',
    sortKey: 'active',
    render: ({ active }) => <CustomerStatusBadge active={active} />,
  },
  { key: 'createdAt', header: 'Alta', sortKey: 'createdAt', render: ({ createdAt }) => formatShortDate(createdAt) },
]

export function CustomerTable({ customers, sort, onSortChange, isUpdating, onDelete }: CustomerTableProps) {
  const { search } = useLocation()
  const listState: ListReturnState = { listSearch: search }

  const actions: Column<Customer>[] = onDelete
    ? [
        {
          key: 'actions',
          header: <span className="sr-only">Acciones</span>,
          isPinned: true,
          render: (customer) => (
            <RowActions
              editLabel={`Editar a ${customer.name} ${customer.lastName}`}
              editTo={`/customers/${customer.id}/edit`}
              editState={listState}
              deleteLabel={`Eliminar a ${customer.name} ${customer.lastName}`}
              onDelete={() => onDelete(customer)}
            />
          ),
        },
      ]
    : []

  return (
    <DataTable
      caption="Clientes"
      columns={[...COLUMNS, ...actions]}
      rows={customers}
      getRowKey={(customer) => customer.id}
      sort={sort}
      onSortChange={onSortChange}
      isUpdating={isUpdating}
    />
  )
}

function NameLink({ customer }: { customer: Customer }) {
  const { search } = useLocation()
  const state: ListReturnState = { listSearch: search }

  return (
    <TextLink to={`/customers/${customer.id}`} state={state}>
      {customer.name}
      <span className="sr-only"> {customer.lastName}</span>
    </TextLink>
  )
}
