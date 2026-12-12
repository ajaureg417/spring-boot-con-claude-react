import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import type { To } from 'react-router'
import { todayIso } from '../../lib/dates.ts'
import { applyServerErrors, isDuplicateError } from '../../lib/formErrors.ts'
import { customerFormSchema, type CustomerFormValues } from '../../schemas/customer.ts'
import { Button } from '../ui/Button.tsx'
import { ButtonLink } from '../ui/ButtonLink.tsx'
import { Checkbox } from '../ui/Checkbox.tsx'
import { FormField } from '../ui/FormField.tsx'
import { Input } from '../ui/Input.tsx'

type CustomerFormProps = {
  defaultValues?: CustomerFormValues
  isPending: boolean
  submitLabel: string
  cancelTo: To
  cancelState?: unknown
  onSubmit: (values: CustomerFormValues, callbacks: { onError: (error: Error) => void }) => void
}

const EMPTY_VALUES: CustomerFormValues = {
  name: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  birthDate: '',
  active: true,
}

const FIELDS = ['name', 'lastName', 'email', 'phone', 'address', 'city', 'birthDate', 'active'] as const

export function CustomerForm({
  defaultValues = EMPTY_VALUES,
  isPending,
  submitLabel,
  cancelTo,
  cancelState,
  onSubmit,
}: CustomerFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CustomerFormValues>({ resolver: zodResolver(customerFormSchema), defaultValues })

  function handleError(error: Error) {
    if (isDuplicateError(error)) {
      setError('email', { message: 'Ya hay otro cliente con este email' }, { shouldFocus: true })
    } else if (!applyServerErrors(error, setError, FIELDS)) {
      setError('root', { message: error.message })
    }
  }

  function submit(values: CustomerFormValues) {
    if (!isPending) onSubmit(values, { onError: handleError })
  }

  const field = (name: Exclude<keyof CustomerFormValues, 'active'>) => ({
    id: name,
    'aria-invalid': errors[name] ? true : undefined,
    ...register(name),
  })

  return (
    <form onSubmit={handleSubmit(submit)} noValidate autoComplete="off" className="space-y-5">
      {errors.root && (
        <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-danger">
          {errors.root.message}
        </p>
      )}
      <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
        <FormField label="Nombre" htmlFor="name" error={errors.name?.message}>
          <Input {...field('name')} />
        </FormField>
        <FormField label="Apellido" htmlFor="lastName" error={errors.lastName?.message}>
          <Input {...field('lastName')} />
        </FormField>
        <FormField label="Email" htmlFor="email" error={errors.email?.message}>
          <Input type="email" {...field('email')} />
        </FormField>
        <FormField label="Teléfono" htmlFor="phone" error={errors.phone?.message}>
          <Input type="tel" {...field('phone')} />
        </FormField>
        <FormField label="Dirección" htmlFor="address" error={errors.address?.message}>
          <Input {...field('address')} />
        </FormField>
        <FormField label="Ciudad" htmlFor="city" error={errors.city?.message}>
          <Input {...field('city')} />
        </FormField>
        <FormField label="Fecha de nacimiento" htmlFor="birthDate" error={errors.birthDate?.message}>
          <Input type="date" min="1900-01-01" max={todayIso()} {...field('birthDate')} />
        </FormField>
      </div>
      <Checkbox {...register('active')}>Cliente activo</Checkbox>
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
