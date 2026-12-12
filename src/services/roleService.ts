import { z } from 'zod'
import { http } from '../lib/http.ts'
import { roleSchema, type Role, type RoleFormValues } from '../schemas/role.ts'

const BASE_PATH = '/api/roles'

/** Todos los roles, ordenados por nombre: la API no los pagina. */
export function getRoles(signal?: AbortSignal): Promise<Role[]> {
  return http.get(BASE_PATH, z.array(roleSchema), signal)
}

export function getRole(id: number, signal?: AbortSignal): Promise<Role> {
  return http.get(`${BASE_PATH}/${id}`, roleSchema, signal)
}

export function createRole(values: RoleFormValues): Promise<Role> {
  return http.post(BASE_PATH, values, roleSchema)
}

export function updateRole(id: number, values: RoleFormValues): Promise<Role> {
  return http.put(`${BASE_PATH}/${id}`, values, roleSchema)
}

export function deleteRole(id: number): Promise<void> {
  return http.delete(`${BASE_PATH}/${id}`)
}
