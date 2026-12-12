import { PageTitle } from '../components/ui/PageTitle.tsx'
import { TextLink } from '../components/ui/TextLink.tsx'

export function NotFoundPage() {
  return (
    <section className="max-w-2xl space-y-3">
      <PageTitle>Página no encontrada</PageTitle>
      <h1 className="text-3xl">Esta página no existe</h1>
      <p className="text-lg text-muted">Revisa la dirección o vuelve al inicio.</p>
      <TextLink to="/" className="inline-block">
        Ir al inicio
      </TextLink>
    </section>
  )
}
