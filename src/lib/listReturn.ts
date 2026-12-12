import { z } from 'zod'

// Estado de navegación que lleva el detalle para volver al listado con los mismos filtros.
const listReturnSchema = z.object({ listSearch: z.string().startsWith('?') })

export type ListReturnState = { listSearch: string }

/** Los filtros del listado del que se viene, o '' si se llegó por otra vía. */
export function readListSearch(state: unknown): string {
  const result = listReturnSchema.safeParse(state)
  return result.success ? result.data.listSearch : ''
}
