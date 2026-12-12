import type { ComponentProps } from 'react'

type InputProps = ComponentProps<'input'>

// En React 19 `ref` es una prop normal: funciona directo con register() de React Hook Form.
export function Input({ className = '', ...props }: InputProps) {
  return (
    <input
      className={`rounded-md border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 focus:outline-none aria-invalid:border-red-500 ${className}`}
      {...props}
    />
  )
}
