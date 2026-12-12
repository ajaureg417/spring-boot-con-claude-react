import { useSyncExternalStore } from 'react'

// Mismo corte que `md:` de Tailwind.
const desktopQuery = window.matchMedia('(min-width: 48rem)')

function subscribe(callback: () => void) {
  desktopQuery.addEventListener('change', callback)
  return () => desktopQuery.removeEventListener('change', callback)
}

export function useIsDesktop(): boolean {
  return useSyncExternalStore(subscribe, () => desktopQuery.matches)
}
