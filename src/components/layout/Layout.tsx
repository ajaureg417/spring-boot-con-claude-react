import { Outlet, ScrollRestoration, useNavigation } from 'react-router'
import { useFocusOnNavigation } from '../../hooks/useFocusOnNavigation.ts'
import { FlashMessages } from '../ui/FlashMessages.tsx'
import { Footer } from './Footer.tsx'
import { Header } from './Header.tsx'

export function Layout() {
  const mainRef = useFocusOnNavigation<HTMLElement>()
  const isLoadingPage = useNavigation().state === 'loading'

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:rounded-md focus:bg-surface focus:px-4 focus:py-2 focus:font-medium"
      >
        Saltar al contenido
      </a>
      <FlashMessages />
      <Header />
      <main
        ref={mainRef}
        id="contenido"
        tabIndex={-1}
        aria-busy={isLoadingPage}
        // Se atenúa solo si la página siguiente tarda en descargarse.
        className={`w-full flex-1 px-4 py-6 outline-none sm:px-6 sm:py-8 ${isLoadingPage ? 'opacity-60 transition-opacity delay-200' : ''}`}
      >
        <Outlet />
      </main>
      <Footer />
      {/* Una página nueva empieza arriba; con el botón atrás se recupera la posición. */}
      <ScrollRestoration />
    </div>
  )
}
