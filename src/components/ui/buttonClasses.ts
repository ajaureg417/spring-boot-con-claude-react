export type ButtonVariant = 'primary' | 'secondary' | 'danger'

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'border-petrol bg-petrol text-surface hover:border-petrol-dark hover:bg-petrol-dark',
  secondary: 'border-line-strong bg-surface text-ink hover:bg-petrol-soft',
  danger: 'border-danger bg-danger text-surface hover:border-danger-dark hover:bg-danger-dark',
}

/** Aspecto común de Button y ButtonLink. */
export function buttonClasses(variant: ButtonVariant): string {
  return `min-h-10 rounded-md border px-4 py-2 font-medium disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:opacity-50 ${VARIANT_CLASSES[variant]}`
}
