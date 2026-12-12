import { z } from 'zod'
import { http, HttpError } from '../lib/http.ts'
import { sessionUserSchema, type LoginValues, type SessionUser } from '../schemas/auth.ts'

export const login = (values: LoginValues) => http.post('/api/auth/login', values, sessionUserSchema)

export const logout = () => http.post('/api/auth/logout', undefined, z.unknown())

/** El usuario de la sesión, o null si no hay sesión: es un resultado normal, no un error. */
export async function getCurrentUser(signal?: AbortSignal): Promise<SessionUser | null> {
  try {
    return await http.get('/api/auth/me', sessionUserSchema, signal)
  } catch (error) {
    if (error instanceof HttpError && error.status === 401) return null
    throw error
  }
}
