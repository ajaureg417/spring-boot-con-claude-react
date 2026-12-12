import { ErrorState } from '../components/ui/ErrorState.tsx'
import { PageTitle } from '../components/ui/PageTitle.tsx'

/** Una página que no se pudo descargar (sin red, o una versión nueva publicada) o que falló al mostrarse. */
export function RouteErrorPage() {
  return (
    <section className="max-w-2xl space-y-6">
      <PageTitle>Error</PageTitle>
      <h1 className="text-3xl">No se pudo abrir esta página</h1>
      <ErrorState
        title="Algo falló al cargarla"
        message="Revisa tu conexión y vuelve a intentarlo."
        onRetry={() => window.location.reload()}
      />
    </section>
  )
}
