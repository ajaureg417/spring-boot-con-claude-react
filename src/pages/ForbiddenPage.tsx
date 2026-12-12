import { PageTitle } from '../components/ui/PageTitle.tsx'
import { TextLink } from '../components/ui/TextLink.tsx'

export function ForbiddenPage() {
  return (
    <section className="max-w-2xl space-y-3">
      <PageTitle>Sin acceso</PageTitle>
      <h1 className="text-3xl">No tienes acceso a esta página</h1>
      <p className="text-lg text-muted">Tu rol no lo permite. Si lo necesitas, pídeselo a un administrador.</p>
      <TextLink to="/" className="inline-block">
        Ir al inicio
      </TextLink>
    </section>
  )
}
