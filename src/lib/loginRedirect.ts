import { z } from 'zod'

// Lo que RequireAuth deja en el state de la navegación hacia /login. No viaja en la URL:
// un enlace externo no puede elegir adónde se va después de entrar.
const loginStateSchema = z.object({
  from: z.object({
    // «//sitio.com» se interpretaría como otro sitio.
    pathname: z.string().regex(/^\/(?![\\/])/),
    search: z.string(),
    hash: z.string(),
  }),
  isExpired: z.boolean(),
})

export type LoginState = z.infer<typeof loginStateSchema>

export function readLoginState(state: unknown): LoginState | null {
  return loginStateSchema.safeParse(state).data ?? null
}
