import type { ComponentProps, ReactNode } from 'react'

type CheckboxProps = Omit<ComponentProps<'input'>, 'type'> & {
  children: ReactNode
}

export function Checkbox({ children, className = '', ...props }: CheckboxProps) {
  return (
    <label className={`flex min-h-10 w-fit cursor-pointer items-center gap-3 font-medium ${className}`}>
      <input type="checkbox" className="size-5 shrink-0 cursor-pointer accent-petrol" {...props} />
      <span>{children}</span>
    </label>
  )
}
