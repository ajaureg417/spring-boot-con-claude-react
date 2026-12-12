import { z } from 'zod'

// Los permisos que un rol puede conceder: los mismos del enum Permission del backend.
export const permissionSchema = z.enum(['CUSTOMERS_READ', 'CUSTOMERS_WRITE', 'INVOICES_READ', 'INVOICES_WRITE'])
export type RolePermission = z.infer<typeof permissionSchema>

export const roleSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  description: z.string().nullable(),
  permissions: z.array(permissionSchema),
  /** USER y ADMIN: no se editan ni se eliminan. */
  system: z.boolean(),
  userCount: z.number().int(),
  createdAt: z.iso.datetime({ local: true }),
  updatedAt: z.iso.datetime({ local: true }).nullable(),
})
export type Role = z.infer<typeof roleSchema>

export const roleFormSchema = z.object({
  name: z
    .string()
    .trim()
    .toUpperCase()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(20, 'El nombre no puede superar los 20 caracteres')
    .regex(/^[A-Z][A-Z0-9_]*$/, 'Usa letras sin tilde, números y guion bajo, empezando por una letra'),
  description: z.string().trim().max(150, 'La descripción no puede superar los 150 caracteres'),
  permissions: z.array(permissionSchema).min(1, 'Elige al menos un permiso'),
})
export type RoleFormValues = z.infer<typeof roleFormSchema>

export function toRoleFormValues({ name, description, permissions }: Role): RoleFormValues {
  return { name, description: description ?? '', permissions }
}
