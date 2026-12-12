import { keepPreviousData, skipToken, useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { queryKeys } from '../lib/queryKeys.ts'
import { getProtectionReason } from '../lib/userRules.ts'
import type { User, UserFormValues, UserQuery } from '../schemas/user.ts'
import { countActiveAdmins, createUser, deleteUser, getUser, getUsers, updateUser } from '../services/userService.ts'
import { useCurrentUser } from './useAuth.ts'

export function useUsers(query: UserQuery) {
  return useQuery({
    queryKey: queryKeys.users.list(query),
    queryFn: ({ signal }) => getUsers(query, signal),
    placeholderData: keepPreviousData,
  })
}

export function useUser(id: number | undefined) {
  return useQuery({
    queryKey: queryKeys.users.detail(id),
    queryFn: id === undefined ? skipToken : ({ signal }) => getUser(id, signal),
  })
}

/** Devuelve la función que dice por qué un usuario está protegido (ver lib/userRules.ts). */
export function useUserProtection() {
  const { data: currentUser } = useCurrentUser()
  const { data, isError } = useQuery({
    queryKey: queryKeys.users.activeAdminCount,
    queryFn: ({ signal }) => countActiveAdmins(signal),
    staleTime: 0,
  })
  const activeAdminCount = isError ? undefined : data

  return (user: User) => getProtectionReason(user, { currentEmail: currentUser?.email, activeAdminCount })
}

// Cada cambio en usuarios altera también cuántos tiene cada rol.
function invalidateUsersAndRoles(queryClient: QueryClient) {
  void queryClient.invalidateQueries({ queryKey: queryKeys.roles.all })
  return queryClient.invalidateQueries({ queryKey: queryKeys.users.all })
}

// gcTime 0 en alta y edición: la mutación guarda la contraseña en memoria, y no debe quedar ahí.

export function useCreateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createUser,
    onSuccess: () => invalidateUsersAndRoles(queryClient),
    gcTime: 0,
  })
}

export function useUpdateUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, values }: { id: number; values: UserFormValues }) => updateUser(id, values),
    // También si falla: un 409 significa que la pantalla tenía datos viejos.
    onSettled: () => invalidateUsersAndRoles(queryClient),
    gcTime: 0,
  })
}

export function useDeleteUser() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteUser,
    onSettled: (_data, _error, id) => {
      // refetchType none: si su detalle está en pantalla, pedirlo otra vez daría un 404.
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.detail(id), refetchType: 'none' })
      void queryClient.invalidateQueries({ queryKey: queryKeys.users.activeAdminCount })
      void queryClient.invalidateQueries({ queryKey: queryKeys.roles.all })
      return queryClient.invalidateQueries({ queryKey: queryKeys.users.lists })
    },
  })
}
