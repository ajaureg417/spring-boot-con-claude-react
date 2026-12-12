import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { applyServerErrors, isDuplicateError } from '../../lib/formErrors.ts'
import { roleFormSchema, toRoleFormValues, type Role, type RoleFormValues } from '../../schemas/role.ts'
import { Button } from '../ui/Button.tsx'
import { ButtonLink } from '../ui/ButtonLink.tsx'
import { FormField } from '../ui/FormField.tsx'
import { Input } from '../ui/Input.tsx'
import { PermissionsField } from './PermissionsField.tsx'

type RoleFormProps = {
  /** El rol que se edita. Sin él, es un alta y se puede elegir el nombre. */
  role?: Role
  isPending: boolean
  submitLabel: string
  onSubmit: (values: RoleFormValues, callbacks: { onError: (error: Error) => void }) => void
}

const EMPTY_VALUES: RoleFormValues = { name: '', description: '', permissions: [] }
const FIELDS = ['name', 'description', 'permissions'] as const

export function RoleForm({ role, isPending, submitLabel, onSubmit }: RoleFormProps) {
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RoleFormValues>({
    resolver: zodResolver(roleFormSchema),
    defaultValues: role ? toRoleFormValues(role) : EMPTY_VALUES,
  })

  function handleError(error: Error) {
    if (isDuplicateError(error)) {
      setError('name', { message: 'Ya hay otro rol con este nombre' }, { shouldFocus: true })
    } else if (!applyServerErrors(error, setError, FIELDS)) {
      setError('root', { message: error.message })
    }
  }

  function submit(values: RoleFormValues) {
    if (!isPending) onSubmit(values, { onError: handleError })
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate autoComplete="off" className="space-y-5">
      {errors.root && (
        <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-danger">
          {errors.root.message}
        </p>
      )}
      {!role && (
        <FormField
          label="Nombre"
          htmlFor="name"
          hint="Por ejemplo, SOPORTE. No se podrá cambiar después."
          error={errors.name?.message}
        >
          <Input
            id="name"
            className="uppercase"
            aria-invalid={errors.name ? true : undefined}
            {...register('name')}
          />
        </FormField>
      )}
      <FormField label="Descripción (opcional)" htmlFor="description" error={errors.description?.message}>
        <Input id="description" aria-invalid={errors.description ? true : undefined} {...register('description')} />
      </FormField>
      <PermissionsField control={control} />
      {role && role.userCount > 0 && (
        <p className="rounded-md bg-petrol-soft px-3 py-2">
          Si cambias los permisos, se cerrará la sesión de quienes tienen este rol. Los anteriores pueden durar hasta
          15 minutos.
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" aria-disabled={isPending}>
          {isPending ? 'Guardando…' : submitLabel}
        </Button>
        <ButtonLink variant="secondary" to="/roles">
          Cancelar
        </ButtonLink>
      </div>
    </form>
  )
}
