import type { RolePermission } from '../schemas/role.ts'

type Resource = {
  label: string
  read: RolePermission
  readLabel: string
  write: RolePermission
  writeLabel: string
}

/** Los permisos agrupados por recurso, con sus textos. */
export const PERMISSION_RESOURCES: readonly Resource[] = [
  {
    label: 'Clientes',
    read: 'CUSTOMERS_READ',
    readLabel: 'Ver clientes',
    write: 'CUSTOMERS_WRITE',
    writeLabel: 'Crear, editar y eliminar clientes',
  },
  {
    label: 'Facturas',
    read: 'INVOICES_READ',
    readLabel: 'Ver facturas',
    write: 'INVOICES_WRITE',
    writeLabel: 'Crear, editar y eliminar facturas',
  },
]

/** Marca o desmarca un permiso. Escribir incluye leer, así que al quitar leer se quita también escribir. */
export function togglePermission(permissions: RolePermission[], permission: RolePermission): RolePermission[] {
  const next = new Set(permissions)
  const isAdding = !next.delete(permission)
  if (isAdding) next.add(permission)

  const resource = PERMISSION_RESOURCES.find(({ read, write }) => read === permission || write === permission)
  if (resource && isAdding && permission === resource.write) next.add(resource.read)
  if (resource && !isAdding && permission === resource.read) next.delete(resource.write)
  return [...next]
}

/** «Clientes: ver y editar» · «Facturas: ver». */
export function describePermissions(permissions: readonly RolePermission[]): string[] {
  return PERMISSION_RESOURCES.filter(({ read }) => permissions.includes(read)).map(
    ({ label, write }) => `${label}: ${permissions.includes(write) ? 'ver y editar' : 'ver'}`,
  )
}
