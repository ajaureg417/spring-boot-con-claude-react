import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'

/**
 * Al cambiar de página, el enlace o el formulario que tenía el foco desaparece y el teclado
 * volvería al inicio del documento. Este hook lleva el foco al elemento de la ref que devuelve.
 */
export function useFocusOnNavigation<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const { pathname } = useLocation()
  const lastPathname = useRef(pathname)

  useEffect(() => {
    if (lastPathname.current === pathname) return
    lastPathname.current = pathname
    // Si algo conserva el foco (el menú, un campo de la página nueva), se respeta.
    if (document.activeElement === document.body) ref.current?.focus({ preventScroll: true })
  }, [pathname])

  return ref
}
