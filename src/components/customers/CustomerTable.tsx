import { formatShortDate } from '../../lib/dates.ts'
import type { Customer } from '../../schemas/customer.ts'
import { Badge } from '../ui/Badge.tsx'
import { DataTable, type Column, type Sort } from '../ui/DataTable.tsx'

type CustomerTableProps = {
  customers: Customer[]
  sort?: Sort
  onSortChange: (sort: Sort) => void
  isUpdating: boolean
}

// Un registro antiguo puede no tener todos los datos.
const NO_DATA = <span className="text-muted">Sin dato</span>

const COLUMNS: Column<Customer>[] = [
  { key: 'name', header: 'Nombre', sortKey: 'name', render: ({ name }) => <span className="font-medium">{name}</span> },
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
    render: ({ active }) => <Badge tone={active ? 'success' : 'neutral'}>{active ? 'Activo' : 'Inactivo'}</Badge>,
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
