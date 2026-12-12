import { PageTitle } from '../components/ui/PageTitle.tsx'

export function HomePage() {
  return (
    <section className="max-w-2xl space-y-3">
      <PageTitle>Inicio</PageTitle>
      <h1 className="text-3xl">Clientes y usuarios en un solo registro</h1>
      <p className="text-lg text-muted">
        Desde aquí vas a buscar, agregar y mantener al día los datos de tus clientes y las cuentas de tu equipo.
      </p>
    </section>
  )
}
