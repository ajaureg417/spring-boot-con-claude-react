import { PageTitle } from './PageTitle.tsx'

/** Pantalla completa de espera, antes de que haya Layout. */
export function PageLoading() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-16">
      <PageTitle>Cargando</PageTitle>
      <p role="status" className="text-muted">
        Cargando…
      </p>
    </main>
  )
}
