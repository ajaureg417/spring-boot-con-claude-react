import { z } from 'zod'

export const roleSchema = z.enum(['USER', 'ADMIN'])
export type Role = z.infer<typeof roleSchema>

// Lo que devuelven login, refresh y /me. La API nunca envía la contraseña ni los tokens.
export const sessionUserSchema = z.object({
  id: z.number().int(),
  email: z.string(),
  role: z.string(),
  /** Lo que concede su rol. Como texto: un permiso nuevo del backend no debe impedir entrar. */
  permissions: z.array(z.string()),
})
export type SessionUser = z.infer<typeof sessionUserSchema>

// El largo de la contraseña no se valida aquí: en el login solo importa si es la correcta.
export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Ingresa tu email').pipe(z.email('El email no tiene un formato válido')),
  password: z.string().min(1, 'Ingresa tu contraseña'),
})
export type LoginValues = z.infer<typeof loginSchema>
