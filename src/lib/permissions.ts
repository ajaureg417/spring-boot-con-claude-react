import type { SessionUser } from '../schemas/auth.ts'
import type { RolePermission } from '../schemas/role.ts'

// ACCESS_MANAGE (usuarios y roles) no es un permiso de la API: es exclusivo del rol ADMIN.
export type Permission = RolePermission | 'ACCESS_MANAGE'

// Solo decide qué se muestra: quien protege los datos es el backend.
export function can(user: SessionUser | null | undefined, permission: Permission): boolean {
  if (!user) return false
  if (permission === 'ACCESS_MANAGE') return user.role === 'ADMIN'
  return user.permissions.includes(permission)
}
