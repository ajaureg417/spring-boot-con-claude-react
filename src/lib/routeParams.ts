import { z } from 'zod'

const idSchema = z
  .string()
  .regex(/^[1-9]\d{0,14}$/)
  .transform(Number)

/** El id de la URL, o undefined si no puede ser un id. */
export function parseId(param: string | undefined): number | undefined {
  return idSchema.safeParse(param).data
}
