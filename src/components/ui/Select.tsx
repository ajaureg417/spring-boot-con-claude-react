import { use, type ComponentProps } from 'react'
import { FieldDescriptionContext } from './fieldDescription.ts'

type SelectProps = ComponentProps<'select'>

export function Select({ className = '', ...props }: SelectProps) {
  return (
    <select
      aria-describedby={use(FieldDescriptionContext)}
      className={`min-h-10 w-full rounded-md border border-line-strong bg-surface px-3 py-2 focus-visible:border-petrol focus-visible:outline-offset-0 disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted aria-invalid:border-danger ${className}`}
      {...props}
    />
  )
}
