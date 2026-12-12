import type { ComponentProps } from 'react'
import type { User } from '../../schemas/user.ts'
import { ConfirmDialog } from '../ui/ConfirmDialog.tsx'

type DeleteUserDialogProps = Omit<ComponentProps<typeof ConfirmDialog>, 'title' | 'children' | 'confirmLabel'> & {
  user: User
}

export function DeleteUserDialog({ user, ...props }: DeleteUserDialogProps) {
  return (
    <ConfirmDialog title={`¿Eliminar a ${user.email}?`} confirmLabel="Eliminar usuario" {...props}>
      <p>No se puede deshacer. Si tiene la sesión abierta, puede conservar el acceso hasta 15 minutos.</p>
    </ConfirmDialog>
  )
}
