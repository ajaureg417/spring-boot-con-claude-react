import { Link, useLocation } from 'react-router'
import { formatShortDate } from '../../lib/dates.ts'
import type { ListReturnState } from '../../lib/listReturn.ts'
import type { Customer } from '../../schemas/customer.ts'
import { DataTable, type Column, type Sort } from '../ui/DataTable.tsx'
import { CustomerStatusBadge } from './CustomerStatusBadge.tsx'

type CustomerTableProps = {
  customers: Customer[]
  sort?: Sort
  onSortChange: (sort: Sort) => void
  isUpdating: boolean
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

export function CustomerTable({ customers, sort, onSortChange, isUpdating }: CustomerTableProps) {
  return (
    <DataTable
      caption="Clientes"
      columns={COLUMNS}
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
    <Link
      to={`/customers/${customer.id}`}
      state={state}
      className="font-medium text-petrol underline underline-offset-4 hover:text-petrol-dark"
    >
      {customer.name}
      <span className="sr-only"> {customer.lastName}</span>
    </Link>
  )
}
