import type { ComponentProps } from 'react'
import { Link } from 'react-router'
import { buttonClasses, type ButtonVariant } from './buttonClasses.ts'

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: ButtonVariant
}

// Para ir a otra página. Si la acción ocurre en esta, usa Button.
export function ButtonLink({ variant = 'primary', className = '', ...props }: ButtonLinkProps) {
  return <Link className={`inline-block ${buttonClasses(variant)} ${className}`} {...props} />
}
