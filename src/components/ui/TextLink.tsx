import type { ComponentProps } from 'react'
import { Link } from 'react-router'

export function TextLink({ className = '', ...props }: ComponentProps<typeof Link>) {
  return (
    <Link
      className={`font-medium text-petrol underline underline-offset-4 hover:text-petrol-dark ${className}`}
      {...props}
    />
  )
}
