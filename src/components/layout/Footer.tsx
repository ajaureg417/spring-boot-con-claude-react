import { APP_NAME } from '../../lib/config.ts'

// Se calcula una vez al cargar el módulo: new Date() dentro del render lo haría impuro.
const CURRENT_YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="border-t border-line px-4 py-4 text-sm text-muted sm:px-6">
      <p>
        {APP_NAME}, {CURRENT_YEAR}
      </p>
    </footer>
  )
}
