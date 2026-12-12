import type { z } from 'zod'
import { API_URL } from './config.ts'
import { withSessionLock } from './sessionLock.ts'

// Nombres que usa Spring Security con CookieCsrfTokenRepository.
const CSRF_COOKIE = 'XSRF-TOKEN'
const CSRF_HEADER = 'X-XSRF-TOKEN'

const CURRENT_USER_PATH = '/api/auth/me'
const REFRESH_PATH = '/api/auth/refresh'

// Un 401 de estas rutas es su respuesta final: no se intenta renovar la sesión.
const WITHOUT_RENEWAL = ['/api/auth/login', '/api/auth/logout', REFRESH_PATH]

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

type RequestOptions = {
  method?: HttpMethod
  body?: unknown
  signal?: AbortSignal
  keepalive?: boolean
}

export class HttpError extends Error {
  readonly status: number
  readonly body: unknown

  constructor(status: number, message: string, body: unknown) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    this.body = body
  }
}

function readCookie(name: string): string | undefined {
  const entry = document.cookie.split('; ').find((cookie) => cookie.startsWith(`${name}=`))
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : undefined
}

async function readBody(response: Response): Promise<unknown> {
  if (response.status === 204) return null
  const contentType = response.headers.get('Content-Type') ?? ''
  // Cubre application/json y application/problem+json (los ProblemDetail de Spring).
  return /[/+]json\b/i.test(contentType) ? response.json() : response.text()
}

function errorMessage(body: unknown, response: Response): string {
  if (typeof body === 'object' && body !== null) {
    const { message, detail } = body as { message?: unknown; detail?: unknown }
    if (typeof message === 'string') return message
    if (typeof detail === 'string') return detail
  }
  // Lo responde el proxy (Vite, Vercel o Render) cuando el backend está detenido o arrancando.
  if ([502, 503, 504].includes(response.status)) {
    return 'El servidor no está disponible en este momento. Espera un poco e inténtalo de nuevo.'
  }
  if (typeof body === 'string' && body.length > 0 && body.length < 200) return body
  return `Error ${response.status}: ${response.statusText || 'la petición falló'}`
}

// fetch solo falla si no hay respuesta, y su mensaje llega en inglés («Failed to fetch»).
async function fetchOrExplain(url: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init)
  } catch (error) {
    if (init.signal?.aborted) throw error
    throw new Error('No se pudo conectar con el servidor. Revisa tu conexión e inténtalo de nuevo.', { cause: error })
  }
}

async function request(path: string, { method = 'GET', body, signal, keepalive }: RequestOptions = {}): Promise<unknown> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (method !== 'GET') {
    const csrfToken = readCookie(CSRF_COOKIE)
    if (csrfToken) headers[CSRF_HEADER] = csrfToken
  }

  const response = await fetchOrExplain(`${API_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials: 'include', // envía y recibe las cookies de sesión
    signal,
    keepalive,
  })

  const data = await readBody(response)
  if (!response.ok) throw new HttpError(response.status, errorMessage(data, response), data)
  return data
}

export const isNotFound = (error: unknown) => error instanceof HttpError && error.status === 404

const isUnauthorized = (error: unknown) => error instanceof HttpError && error.status === 401

// true si la petición salió bien y false si dio 401. Otro fallo (red, 5xx) se lanza: no
// significa que la sesión haya terminado.
async function succeeds(path: string, options?: RequestOptions): Promise<boolean> {
  try {
    await request(path, options)
    return true
  } catch (error) {
    if (isUnauthorized(error)) return false
    throw error
  }
}

let renewal: Promise<boolean> | null = null

// Renueva el access token vencido. Todas las peticiones de la pestaña esperan la misma
// renovación, y el bloqueo hace esperar a las demás pestañas.
function renewSession(): Promise<boolean> {
  renewal ??= withSessionLock(
    async () =>
      // Si /me responde, otra pestaña ya renovó mientras se esperaba el bloqueo.
      (await succeeds(CURRENT_USER_PATH)) ||
      // keepalive: si se recarga la página, el navegador termina la petición y guarda las cookies.
      succeeds(REFRESH_PATH, { method: 'POST', keepalive: true }),
  ).finally(() => {
    renewal = null
  })
  return renewal
}

// El access token dura 15 minutos: ante un 401 se renueva la sesión y se repite la petición una vez.
async function send(path: string, options?: RequestOptions): Promise<unknown> {
  try {
    return await request(path, options)
  } catch (error) {
    if (!isUnauthorized(error) || WITHOUT_RENEWAL.includes(path)) throw error
    if (!(await renewSession())) throw error
    return request(path, options)
  }
}

// Cada respuesta se valida con su esquema Zod: si la API cambia, el error
// aparece aquí y no como un undefined perdido en un componente.
export const http = {
  get: async <T>(path: string, schema: z.ZodType<T>, signal?: AbortSignal): Promise<T> =>
    schema.parse(await send(path, { signal })),
  post: async <T>(path: string, body: unknown, schema: z.ZodType<T>): Promise<T> =>
    schema.parse(await send(path, { method: 'POST', body })),
  put: async <T>(path: string, body: unknown, schema: z.ZodType<T>): Promise<T> =>
    schema.parse(await send(path, { method: 'PUT', body })),
  patch: async <T>(path: string, body: unknown, schema: z.ZodType<T>): Promise<T> =>
    schema.parse(await send(path, { method: 'PATCH', body })),
  delete: async (path: string): Promise<void> => {
    await send(path, { method: 'DELETE' })
  },
}
