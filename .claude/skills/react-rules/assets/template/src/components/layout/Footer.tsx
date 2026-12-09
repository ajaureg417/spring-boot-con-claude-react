import { APP_NAME } from '../../lib/config.ts'

// Se calcula una vez al cargar el módulo: new Date() dentro del render lo haría impuro.
const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white">
      <p className="mx-auto max-w-5xl px-4 py-4 text-center text-sm text-slate-500">
        © {CURRENT_YEAR} {APP_NAME}
      </p>
    </footer>
  )
}
