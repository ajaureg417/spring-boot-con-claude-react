import { useState } from 'react'

/**
 * Copia inmediata de un valor que tarda un instante en actualizarse, como uno de la URL.
 * Sin ella, al escribir en medio de un campo de texto el cursor saltaría al final.
 * Cuando el valor cambia por otra vía (botón atrás, limpiar), el borrador lo sigue.
 */
export function useDraft<T>(value: T) {
  const [state, setState] = useState({ value, draft: value })
  // Ajustar el estado durante el render evita un effect y un render con el valor viejo.
  if (state.value !== value) setState({ value, draft: value })

  const setDraft = (draft: T) => setState((previous) => ({ ...previous, draft }))
  return [state.draft, setDraft] as const
}
