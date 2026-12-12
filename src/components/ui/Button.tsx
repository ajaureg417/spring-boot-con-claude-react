import type { ComponentProps } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'danger'

type ButtonProps = ComponentProps<'button'> & {
  variant?: ButtonVariant
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'border-petrol bg-petrol text-surface hover:border-petrol-dark hover:bg-petrol-dark',
  secondary: 'border-line-strong bg-surface text-ink hover:bg-petrol-soft',
  danger: 'border-danger bg-danger text-surface hover:border-danger-dark hover:bg-danger-dark',
}

export function Button({ variant = 'primary', type = 'button', className = '', ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`min-h-10 rounded-md border px-4 py-2 font-medium disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    />
  )
}
