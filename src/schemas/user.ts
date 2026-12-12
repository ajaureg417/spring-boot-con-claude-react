import { z } from 'zod'
import { roleSchema } from './auth.ts'
import { pageParamSchema, pageSchema, pageSizeParamSchema } from './page.ts'

// Lo que devuelve la API: nunca incluye la contraseña.
export const userSchema = z.object({
  id: z.number().int(),
  email: z.string(),
  role: z.string(),
  enabled: z.boolean(),
  createdAt: z.iso.datetime({ local: true }),
  updatedAt: z.iso.datetime({ local: true }).nullable(),
})
export type User = z.infer<typeof userSchema>

export const userPageSchema = pageSchema(userSchema)

const userSortSchema = z.object({
  key: z.enum(['id', 'email', 'role', 'enabled', 'createdAt']),
  direction: z.enum(['asc', 'desc']),
})

// Filtros, orden y página en la URL del listado. Un valor inválido se ignora sin perder los demás.
export const userQuerySchema = z.object({
  /** La API busca solo en el email. */
  search: z.string().optional(),
  role: roleSchema.optional().catch(undefined),
  enabled: z
    .enum(['true', 'false'])
    .transform((value) => value === 'true')
    .optional()
    .catch(undefined),
  page: pageParamSchema,
  size: pageSizeParamSchema,
  sort: z
    .string()
    .transform((value) => {
      const [key, direction] = value.split(',')
      return { key, direction }
    })
    .pipe(userSortSchema)
    .optional()
    .catch(undefined),
})
export type UserQuery = z.infer<typeof userQuerySchema>
export type UserFilters = Omit<UserQuery, 'page' | 'size' | 'sort'>

// BCrypt solo admite 72 bytes, y una tilde o una ñ ocupan dos.
const fitsInBcrypt = (password: string) => new TextEncoder().encode(password).length <= 72

const passwordSchema = z
  .string()
  .min(8, 'La contraseña debe tener al menos 8 caracteres')
  .refine((password) => password.trim() !== '', 'La contraseña no puede tener solo espacios')
  .refine(fitsInBcrypt, 'La contraseña admite hasta 72 caracteres (las tildes y la ñ cuentan doble)')

export const userCreateSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'El email es obligatorio')
    .max(150, 'El email no puede superar los 150 caracteres')
    .pipe(z.email('El email no tiene un formato válido')),
  password: passwordSchema,
  role: z.string().min(1, 'Elige un rol'),
  enabled: z.boolean(),
})

/** Al editar, la contraseña vacía conserva la actual. */
export const userEditSchema = userCreateSchema.extend({ password: z.literal('').or(passwordSchema) })

export type UserFormValues = z.infer<typeof userCreateSchema>

export function toUserFormValues({ email, role, enabled }: User): UserFormValues {
  return { email, role, enabled, password: '' }
}
