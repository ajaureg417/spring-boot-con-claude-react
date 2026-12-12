import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { HttpError } from './http.ts'
import { queryKeys } from './queryKeys.ts'

// Un 401 que llega hasta aquí es definitivo: la sesión terminó. Se refleja en la query de
// la sesión y las rutas protegidas reaccionan solas, sin redirigir desde aquí.
function handleError(error: unknown) {
  if (error instanceof HttpError && error.status === 401) {
    queryClient.setQueryData(queryKeys.session, null)
  }
}

// Repetir una petición que el servidor rechazó (4xx) daría el mismo resultado.
function shouldRetry(failureCount: number, error: unknown) {
  const isRejected = error instanceof HttpError && error.status < 500
  return !isRejected && failureCount < 1
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: handleError }),
  mutationCache: new MutationCache({ onError: handleError }),
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: shouldRetry,
      refetchOnWindowFocus: false,
    },
  },
})
