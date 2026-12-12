import type { ReactNode } from 'react'

export function DetailList({ children }: { children: ReactNode }) {
  return <dl className="divide-y divide-line rounded-md border border-line bg-surface">{children}</dl>
}

export function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="gap-4 px-4 py-3 sm:grid sm:grid-cols-[10rem_1fr]">
      <dt className="text-muted">{label}</dt>
      <dd className="min-w-0 font-medium break-words">
        {children || <span className="font-normal text-muted">Sin dato</span>}
      </dd>
    </div>
  )
}
