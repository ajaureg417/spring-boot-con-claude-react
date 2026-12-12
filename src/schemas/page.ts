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
