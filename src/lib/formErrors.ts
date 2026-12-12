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
  let allMapped = entries.length > 0
  for (const [name, message] of entries) {
    const field = fields.find((candidate) => candidate === name)
    if (field) setError(field, { type: 'server', message })
    else allMapped = false
  }
  return allMapped
}
