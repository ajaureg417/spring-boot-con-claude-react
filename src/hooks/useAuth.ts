import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { queryKeys } from '../lib/queryKeys.ts'
import type { SessionUser } from '../schemas/auth.ts'
import { getCurrentUser, login, logout } from '../services/authService.ts'

// Cambia la sesión y borra los datos del usuario anterior. No usa queryClient.clear():
// quitaría también la query de la sesión, y quien la está mirando no se enteraría del cambio.
async function replaceSession(queryClient: QueryClient, user: SessionUser | null) {
  await queryClient.cancelQueries()
  queryClient.setQueryData(queryKeys.session, user)
  queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== queryKeys.session[0] })
}

export function useCurrentUser() {
  return useQuery({
    queryKey: queryKeys.session,
    queryFn: ({ signal }) => getCurrentUser(signal),
  })
}

export function useLogin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: login,
    onSuccess: (user) => replaceSession(queryClient, user),
    gcTime: 0, // la mutación guarda la contraseña en memoria: que no sobreviva a la pantalla
  })
}

export function useLogout() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: logout,
    onSuccess: () => replaceSession(queryClient, null),
  })
}
