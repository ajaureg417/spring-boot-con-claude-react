import { zodResolver } from '@hookform/resolvers/zod'
import { useController, useForm } from 'react-hook-form'
import { applyServerErrors, isDuplicateError } from '../../lib/formErrors.ts'
import { PERMISSION_RESOURCES, togglePermission } from '../../lib/rolePermissions.ts'
import { roleFormSchema, toRoleFormValues, type Role, type RoleFormValues } from '../../schemas/role.ts'
import { Button } from '../ui/Button.tsx'
import { ButtonLink } from '../ui/ButtonLink.tsx'
import { Checkbox } from '../ui/Checkbox.tsx'
import { FormField } from '../ui/FormField.tsx'
import { Input } from '../ui/Input.tsx'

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
  const { field: permissions } = useController({ control, name: 'permissions' })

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
            aria-describedby="name-hint"
            aria-invalid={errors.name ? true : undefined}
            {...register('name')}
          />
        </FormField>
      )}
      <FormField label="Descripción (opcional)" htmlFor="description" error={errors.description?.message}>
        <Input id="description" aria-invalid={errors.description ? true : undefined} {...register('description')} />
      </FormField>
      <fieldset aria-describedby={errors.permissions ? 'permissions-error' : undefined} className="space-y-2">
        <legend className="font-medium">Permisos</legend>
        <p className="text-sm text-muted">Administrar usuarios y roles es exclusivo de ADMIN.</p>
        {PERMISSION_RESOURCES.map(({ read, readLabel, write, writeLabel }, index) => (
          <div key={read} className="rounded-md border border-line bg-surface px-4 py-2">
            {[
              { permission: read, label: readLabel },
              { permission: write, label: writeLabel },
            ].map(({ permission, label }) => (
              <Checkbox
                key={permission}
                // El primero recibe el foco si falta elegir alguno.
                ref={index === 0 && permission === read ? permissions.ref : undefined}
                checked={permissions.value.includes(permission)}
                onChange={() => permissions.onChange(togglePermission(permissions.value, permission))}
              >
                {label}
              </Checkbox>
            ))}
          </div>
        ))}
        {errors.permissions && (
          <p id="permissions-error" role="alert" className="text-sm text-danger">
            {errors.permissions.message}
          </p>
        )}
      </fieldset>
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
