import { use, type ComponentProps } from 'react'
import { FieldDescriptionContext } from './fieldDescription.ts'

type InputProps = ComponentProps<'input'>

// En React 19 `ref` es una prop normal: funciona directo con register() de React Hook Form.
export function Input({ className = '', ...props }: InputProps) {
  return (
    <input
      aria-describedby={use(FieldDescriptionContext)}
      className={`min-h-10 w-full rounded-md border border-line-strong bg-surface px-3 py-2 placeholder:text-muted focus-visible:border-petrol focus-visible:outline-offset-0 disabled:cursor-not-allowed disabled:bg-canvas disabled:text-muted aria-invalid:border-danger ${className}`}
      {...props}
    />
  )
}
