import { z } from 'zod'

// Página de Spring (PagedModel): { content, page }. `number` empieza en 0.
export const pageInfoSchema = z.object({
  size: z.number().int(),
  number: z.number().int(),
  totalElements: z.number().int(),
  totalPages: z.number().int(),
})

export type PageInfo = z.infer<typeof pageInfoSchema>

export type Page<T> = {
  content: T[]
  page: PageInfo
}

export function pageSchema<T>(itemSchema: z.ZodType<T>): z.ZodType<Page<T>> {
  return z.object({
    content: z.array(itemSchema),
    page: pageInfoSchema,
  })
}

// Página y tamaño en la URL de un listado. Un valor inválido se ignora y vale el de siempre.
// La primera página es 1 (la API cuenta desde 0).
export const PAGE_SIZES = [10, 20, 50]

export const pageParamSchema = z
  .string()
  .regex(/^[1-9]\d{0,5}$/)
  .transform(Number)
  .default(1)
  .catch(1)

export const pageSizeParamSchema = z
  .string()
  .transform(Number)
  .refine((size) => PAGE_SIZES.includes(size))
  .default(PAGE_SIZES[0])
  .catch(PAGE_SIZES[0])
