import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { To } from 'react-router'
import { applyServerErrors, isDuplicateError } from '../../lib/formErrors.ts'
import {
  toUserFormValues,
  userCreateSchema,
  userEditSchema,
  type User,
  type UserFormValues,
} from '../../schemas/user.ts'
import { Button } from '../ui/Button.tsx'
import { ButtonLink } from '../ui/ButtonLink.tsx'
import { Checkbox } from '../ui/Checkbox.tsx'
import { FormField } from '../ui/FormField.tsx'
import { Input } from '../ui/Input.tsx'
import { Select } from '../ui/Select.tsx'
import { RoleOptions } from './RoleOptions.tsx'
import { RoleBadge, UserStatusBadge } from './UserBadges.tsx'

type UserFormProps = {
  roleNames: string[]
  /** El usuario que se edita. Sin él, es un alta y la contraseña es obligatoria. */
  user?: User
  /** Por qué no se le puede cambiar el rol ni el estado (ver lib/userRules.ts). */
  protectionReason?: string
  isPending: boolean
  submitLabel: string
  cancelTo: To
  cancelState?: unknown
  onSubmit: (values: UserFormValues, callbacks: { onError: (error: Error) => void }) => void
}

const EMPTY_VALUES: UserFormValues = { email: '', password: '', role: 'USER', enabled: true }
const FIELDS = ['email', 'password', 'role', 'enabled'] as const

export function UserForm({
  roleNames,
  user,
  protectionReason,
  isPending,
  submitLabel,
  cancelTo,
  cancelState,
  onSubmit,
}: UserFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<UserFormValues>({
    resolver: zodResolver(user ? userEditSchema : userCreateSchema),
    defaultValues: user ? toUserFormValues(user) : EMPTY_VALUES,
  })

  function handleError(error: Error) {
    if (isDuplicateError(error)) {
      setError('email', { message: 'Ya hay otro usuario con este email' }, { shouldFocus: true })
    } else if (!applyServerErrors(error, setError, FIELDS)) {
      setError('root', { message: error.message })
    }
  }

  function submit(values: UserFormValues) {
    if (isPending) return
    // La protección pudo aparecer después de cambiar el rol o el estado: esos cambios no se envían.
    const allowed = user && protectionReason ? { ...values, role: user.role, enabled: user.enabled } : values
    onSubmit(allowed, { onError: handleError })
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
        label={user ? 'Contraseña nueva' : 'Contraseña'}
        htmlFor="password"
        hint={user ? 'Déjala vacía para conservar la actual. Si la cambias, entre 8 y 72 caracteres.' : 'Entre 8 y 72 caracteres.'}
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
      {user && protectionReason ? (
        <div className="space-y-2">
          <p className="font-medium">Rol y estado</p>
          <p className="flex gap-2">
            <RoleBadge role={user.role} />
            <UserStatusBadge enabled={user.enabled} />
          </p>
          <p className="text-sm text-muted">{protectionReason}</p>
        </div>
      ) : (
        <>
          <FormField label="Rol" htmlFor="role" error={errors.role?.message}>
            <Select id="role" {...register('role')}>
              <RoleOptions names={roleNames} current={user?.role ?? EMPTY_VALUES.role} />
            </Select>
          </FormField>
          <Checkbox {...register('enabled')}>Puede iniciar sesión</Checkbox>
        </>
      )}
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
