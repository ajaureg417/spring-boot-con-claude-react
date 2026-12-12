import type { Role, SessionUser } from '../schemas/auth.ts'

export type Permission = 'CUSTOMERS_READ' | 'CUSTOMERS_WRITE' | 'USERS_MANAGE'

// Único lugar que traduce un rol a permisos. Solo decide qué se muestra:
// quien protege los datos es el backend.
const ROLE_PERMISSIONS: Record<Role, readonly Permission[]> = {
  USER: ['CUSTOMERS_READ'],
  ADMIN: ['CUSTOMERS_READ', 'CUSTOMERS_WRITE', 'USERS_MANAGE'],
}

export function can(user: SessionUser | null | undefined, permission: Permission): boolean {
  return user ? ROLE_PERMISSIONS[user.role].includes(permission) : false
}
