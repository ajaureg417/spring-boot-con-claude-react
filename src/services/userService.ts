import { http } from '../lib/http.ts'
import { toListSearch } from '../lib/listSearch.ts'
import type { Page } from '../schemas/page.ts'
import { userPageSchema, userSchema, type User, type UserFormValues, type UserQuery } from '../schemas/user.ts'

const BASE_PATH = '/api/users'

export function getUsers(query: UserQuery, signal?: AbortSignal): Promise<Page<User>> {
  return http.get(`${BASE_PATH}?${toListSearch(query)}`, userPageSchema, signal)
}

export function getUser(id: number, signal?: AbortSignal): Promise<User> {
  return http.get(`${BASE_PATH}/${id}`, userSchema, signal)
}

/** Cuántos administradores habilitados hay, sin importar los filtros de la pantalla. */
export async function countActiveAdmins(signal?: AbortSignal): Promise<number> {
  const { page } = await getUsers({ role: 'ADMIN', enabled: true, page: 1, size: 1 }, signal)
  return page.totalElements
}

export function createUser(values: UserFormValues): Promise<User> {
  return http.post(BASE_PATH, values, userSchema)
}

export function updateUser(id: number, { password, ...values }: UserFormValues): Promise<User> {
  // Sin contraseña nueva no se envía el campo: la API conserva la actual.
  return http.put(`${BASE_PATH}/${id}`, password ? { ...values, password } : values, userSchema)
}

export function deleteUser(id: number): Promise<void> {
  return http.delete(`${BASE_PATH}/${id}`)
}
