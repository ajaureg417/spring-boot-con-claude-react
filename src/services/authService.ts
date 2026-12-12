import { z } from 'zod'
import { http, HttpError } from '../lib/http.ts'
import { withSessionLock } from '../lib/sessionLock.ts'
import { sessionUserSchema, type LoginValues, type SessionUser } from '../schemas/auth.ts'

export const login = (values: LoginValues) => http.post('/api/auth/login', values, sessionUserSchema)

// Con el bloqueo: si se cruzara con una renovación, quedaría una sesión nueva abierta.
export const logout = () => withSessionLock(() => http.post('/api/auth/logout', undefined, z.unknown()))

/** El usuario de la sesión, o null si no hay sesión: es un resultado normal, no un error. */
export async function getCurrentUser(signal?: AbortSignal): Promise<SessionUser | null> {
  try {
    return await http.get('/api/auth/me', sessionUserSchema, signal)
  } catch (error) {
    if (error instanceof HttpError && error.status === 401) return null
    throw error
  }
}
