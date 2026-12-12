import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { applyServerErrors } from '../../lib/formErrors.ts'
import { loginSchema, type LoginValues } from '../../schemas/auth.ts'
import { Button } from '../ui/Button.tsx'
import { FormField } from '../ui/FormField.tsx'
import { Input } from '../ui/Input.tsx'

type LoginFormProps = {
  isPending: boolean
  onSubmit: (values: LoginValues, callbacks: { onError: (error: Error) => void }) => void
}

export function LoginForm({ isPending, onSubmit }: LoginFormProps) {
  const {
    register,
    handleSubmit,
    resetField,
    setError,
    setFocus,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  function handleError(error: Error) {
    resetField('password')
    if (!applyServerErrors(error, setError, ['email', 'password'])) {
      setError('root', { message: error.message })
    }
    setFocus('password')
  }

  function submit(values: LoginValues) {
    if (!isPending) onSubmit(values, { onError: handleError })
  }

  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      {errors.root && (
        <p role="alert" className="rounded-md bg-danger-soft px-3 py-2 text-danger">
          {errors.root.message}
        </p>
      )}
      <FormField label="Email" htmlFor="email" error={errors.email?.message}>
        <Input
          id="email"
          type="email"
          autoComplete="username"
          autoFocus
          aria-invalid={errors.email ? true : undefined}
          {...register('email')}
        />
      </FormField>
      <FormField label="Contraseña" htmlFor="password" error={errors.password?.message}>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          aria-invalid={errors.password ? true : undefined}
          {...register('password')}
        />
      </FormField>
      <Button type="submit" aria-disabled={isPending} className="w-full">
        {isPending ? 'Entrando…' : 'Entrar'}
      </Button>
    </form>
  )
}
