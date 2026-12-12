import type { ReactNode } from 'react'

type EmptyStateProps = {
  title: string
  children?: ReactNode
  /** Botón o enlace con lo que se puede hacer a continuación. */
  action?: ReactNode
}

export function EmptyState({ title, children, action }: EmptyStateProps) {
  return (
    <div className="space-y-3 rounded-md border border-line bg-surface px-6 py-10">
      <div role="status" className="space-y-1">
        <p className="text-lg font-semibold">{title}</p>
        {children && <div className="text-muted">{children}</div>}
      </div>
      {action}
    </div>
  )
}
