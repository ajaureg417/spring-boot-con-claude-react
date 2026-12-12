import { Link } from 'react-router'

export function ForbiddenPage() {
  return (
    <section className="max-w-2xl space-y-3">
      <h1 className="text-3xl">No tienes acceso a esta página</h1>
      <p className="text-lg text-muted">Tu rol no lo permite. Si lo necesitas, pídeselo a un administrador.</p>
      <Link to="/" className="inline-block font-medium text-petrol underline underline-offset-4 hover:text-petrol-dark">
        Ir al inicio
      </Link>
    </section>
  )
}
