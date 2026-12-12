import type { z } from 'zod'
import { API_URL } from './config.ts'

// Nombres que usa Spring Security con CookieCsrfTokenRepository.
const CSRF_COOKIE = 'XSRF-TOKEN'
const CSRF_HEADER = 'X-XSRF-TOKEN'

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

type RequestOptions = {
  method?: HttpMethod
  body?: unknown
  signal?: AbortSignal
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
  if (typeof body === 'string' && body.length > 0 && body.length < 200) return body
  return `Error ${response.status}: ${response.statusText || 'la petición falló'}`
}

async function send(path: string, { method = 'GET', body, signal }: RequestOptions = {}): Promise<unknown> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (method !== 'GET') {
    const csrfToken = readCookie(CSRF_COOKIE)
    if (csrfToken) headers[CSRF_HEADER] = csrfToken
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
    credentials: 'include', // envía y recibe las cookies de sesión
    signal,
  })

  const data = await readBody(response)
  if (!response.ok) throw new HttpError(response.status, errorMessage(data, response), data)
  return data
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
