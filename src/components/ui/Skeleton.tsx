type SkeletonProps = {
  /** Cantidad de filas que se van a mostrar: evita que la página salte al llegar los datos. */
  rows?: number
}

export function Skeleton({ rows = 10 }: SkeletonProps) {
  return (
    <div role="status" className="rounded-md border border-line bg-surface">
      <span className="sr-only">Cargando…</span>
      <div aria-hidden="true" className="divide-y divide-line motion-safe:animate-pulse">
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="flex h-12 items-center gap-6 px-4">
            <div className="h-3 w-1/4 rounded-full bg-line" />
            <div className="h-3 flex-1 rounded-full bg-line" />
            <div className="h-3 w-1/6 rounded-full bg-line" />
          </div>
        ))}
      </div>
    </div>
  )
}
