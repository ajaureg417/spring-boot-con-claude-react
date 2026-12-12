import { skipToken, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '../lib/queryKeys.ts'
import type { RoleFormValues } from '../schemas/role.ts'
import { createRole, deleteRole, getRole, getRoles, updateRole } from '../services/roleService.ts'

export function useRoles() {
  return useQuery({
    queryKey: queryKeys.roles.list,
    queryFn: ({ signal }) => getRoles(signal),
  })
}

/** Solo los nombres, para elegir uno. Vacío mientras cargan. */
export function useRoleNames(): string[] {
  const { data } = useRoles()
  return data?.map(({ name }) => name) ?? []
}

export function useRole(id: number | undefined) {
  return useQuery({
    queryKey: queryKeys.roles.detail(id),
    queryFn: id === undefined ? skipToken : ({ signal }) => getRole(id, signal),
  })
}

export function useCreateRole() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createRole,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.roles.all }),
  })
}

export function useUpdateRole() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, values }: { id: number; values: RoleFormValues }) => updateRole(id, values),
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.roles.all }),
  })
}

export function useDeleteRole() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteRole,
    // También si falla: un 409 significa que alguien asignó el rol mientras tanto.
    onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.roles.all }),
  })
}
