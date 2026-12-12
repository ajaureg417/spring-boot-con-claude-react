import type { ComponentProps } from 'react'
import type { Customer } from '../../schemas/customer.ts'
import { ConfirmDialog } from '../ui/ConfirmDialog.tsx'

type DeleteCustomerDialogProps = Omit<ComponentProps<typeof ConfirmDialog>, 'title' | 'children' | 'confirmLabel'> & {
  customer: Customer
}

export function DeleteCustomerDialog({ customer, ...props }: DeleteCustomerDialogProps) {
  return (
    <ConfirmDialog title={`¿Eliminar a ${customer.name} ${customer.lastName}?`} confirmLabel="Eliminar cliente" {...props}>
      <p>También se eliminarán todas sus facturas. No se puede deshacer desde la aplicación.</p>
    </ConfirmDialog>
  )
}
