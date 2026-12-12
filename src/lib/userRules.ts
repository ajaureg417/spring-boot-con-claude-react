import type { User } from '../schemas/user.ts'

type Context = {
  /** Email de quien usa la aplicación: es el criterio del backend para reconocer «uno mismo». */
  currentEmail: string | undefined
  /** undefined mientras no se sabe, o si no se pudo averiguar. */
  activeAdminCount: number | undefined
}

type ProtectedUser = Pick<User, 'email' | 'role' | 'enabled'>

/**
 * Por qué no se puede eliminar, deshabilitar ni quitar el rol ADMIN a un usuario, o undefined si
 * se puede. Repite las reglas del backend para explicarlas antes de intentarlo; él decide siempre.
 */
export function getProtectionReason(user: ProtectedUser, context: Context): string | undefined {
  if (user.email === context.currentEmail) {
    return 'Es tu propio usuario: no puedes eliminarlo, deshabilitarlo ni quitarle el rol ADMIN.'
  }
  if (user.role !== 'ADMIN' || !user.enabled) return undefined
  if (context.activeAdminCount === undefined) return 'Falta comprobar si hay otro administrador habilitado.'
  if (context.activeAdminCount <= 1) return 'Es el único administrador habilitado: debe quedar al menos uno.'
  return undefined
}
