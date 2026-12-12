import { Link } from 'react-router'

export function NotFoundPage() {
  return (
    <section className="space-y-4 text-center">
      <h1 className="text-3xl font-bold">Página no encontrada</h1>
      <p className="text-slate-600">La dirección que buscas no existe.</p>
      <Link to="/" className="font-medium text-indigo-600 hover:underline">
        Volver al inicio
      </Link>
    </section>
  )
}
