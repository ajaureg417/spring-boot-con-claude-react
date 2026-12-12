import type { FieldValues, Path, UseFormSetError } from 'react-hook-form'
import { z } from 'zod'
import { HttpError } from './http.ts'

// ProblemDetail de validación del backend: errors = { campo: mensaje }.
const validationProblemSchema = z.object({
  errors: z.record(z.string(), z.string()),
})

/**
 * Muestra en cada campo los errores de validación que devolvió el backend.
 * Devuelve true si todos quedaron en un campo del formulario; si es false,
 * quien llama debe mostrar error.message como mensaje general.
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: readonly Path<T>[],
): boolean {
  if (!(error instanceof HttpError)) return false

  const problem = validationProblemSchema.safeParse(error.body)
  if (!problem.success) return false

  const entries = Object.entries(problem.data.errors)
  let mappedCount = 0
  for (const [name, message] of entries) {
    const field = fields.find((candidate) => candidate === name)
    if (!field) continue
    setError(field, { type: 'server', message }, { shouldFocus: mappedCount === 0 })
    mappedCount++
  }
  return mappedCount > 0 && mappedCount === entries.length
}

const duplicateProblemSchema = z.object({ title: z.literal('Recurso duplicado') })

/** El backend rechazó un valor que debe ser único (409). Los demás 409 son reglas de negocio. */
export function isDuplicateError(error: unknown): boolean {
  return error instanceof HttpError && error.status === 409 && duplicateProblemSchema.safeParse(error.body).success
}
