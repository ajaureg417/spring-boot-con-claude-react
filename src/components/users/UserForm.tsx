import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { To } from 'react-router'
import { applyServerErrors, isDuplicateError } from '../../lib/formErrors.ts'
import { roleSchema } from '../../schemas/auth.ts'
import { userCreateSchema, type UserFormValues } from '../../schemas/user.ts'
import { Button } from '../ui/Button.tsx'
import { ButtonLink } from '../ui/ButtonLink.tsx'
import { Checkbox } from '../ui/Checkbox.tsx'
import { FormField } from '../ui/FormField.tsx'
import { Input } from '../ui/Input.tsx'
import { Select } from '../ui/Select.tsx'

type UserFormProps = {
  isPending: boolean
  submitLabel: string
  cancelTo: To
  cancelState?: unknown
  onSubmit: (values: UserFormValues, callbacks: { onError: (error: Error) => void }) => void
}

const EMPTY_VALUES: UserFormValues = { email: '', password: '', role: 'USER', enabled: true }
const FIELDS = ['email', 'password', 'role', 'enabled'] as const

export function UserForm({ isPending, submitLabel, cancelTo, cancelState, onSubmit }: UserFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<UserFormValues>({ resolver: zodResolver(userCreateSchema), defaultValues: EMPTY_VALUES })

  function handleError(error: Error) {
    if (isDuplicateError(error)) {
      setError('email', { message: 'Ya hay otro usuario con este email' }, { shouldFocus: true })
    } else if (!applyServerErrors(error, setError, FIELDS)) {
      setError('root', { message: error.message })
    }
  }

  function submit(values: UserFormValues) {
    if (!isPending) onSubmit(values, { onError: handleError })
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate autoComplete="off" className="space-y-5">
      {errors.root && (
        <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-danger">
          {errors.root.message}
        </p>
      )}
      <FormField label="Email" htmlFor="email" error={errors.email?.message}>
        <Input id="email" type="email" aria-invalid={errors.email ? true : undefined} {...register('email')} />
      </FormField>
      <FormField
        label="Contraseña"
        htmlFor="password"
        hint="Entre 8 y 72 caracteres."
        error={errors.password?.message}
      >
        <Input
          id="password"
          type="password"
          autoComplete="new-password"
          aria-describedby="password-hint"
          aria-invalid={errors.password ? true : undefined}
          {...register('password')}
        />
      </FormField>
      <FormField label="Rol" htmlFor="role" error={errors.role?.message}>
        <Select id="role" {...register('role')}>
          {roleSchema.options.map((role) => (
            <option key={role}>{role}</option>
          ))}
        </Select>
      </FormField>
      <Checkbox {...register('enabled')}>Puede iniciar sesión</Checkbox>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" aria-disabled={isPending}>
          {isPending ? 'Guardando…' : submitLabel}
        </Button>
        <ButtonLink variant="secondary" to={cancelTo} state={cancelState}>
          Cancelar
        </ButtonLink>
      </div>
    </form>
  )
}
