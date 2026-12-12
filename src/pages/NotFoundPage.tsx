import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <section className="max-w-2xl space-y-3">
      <h1 className="text-3xl">Esta página no existe</h1>
      <p className="text-lg text-muted">Revisa la dirección o vuelve al inicio.</p>
      <Link to="/" className="inline-block font-medium text-petrol underline underline-offset-4 hover:text-petrol-dark">
        Ir al inicio
      </Link>
    </section>
  )
}
