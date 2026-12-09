import { useCallback, useState } from 'react'

// Custom hook de UI: abierto/cerrado, visible/oculto...
export function useToggle(initialValue = false) {
  const [value, setValue] = useState(initialValue)
  const toggle = useCallback(() => setValue((prev) => !prev), [])
  return [value, toggle, setValue] as const
}
