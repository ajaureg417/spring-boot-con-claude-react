import { useController, type Control } from 'react-hook-form'
import { PERMISSION_RESOURCES, togglePermission } from '../../lib/rolePermissions.ts'
import type { RoleFormValues } from '../../schemas/role.ts'
import { Checkbox } from '../ui/Checkbox.tsx'

// Es un componente aparte para registrarse después del nombre: React Hook Form lleva el foco
// al primer campo con error según el orden de registro.
export function PermissionsField({ control }: { control: Control<RoleFormValues> }) {
  const {
    field: { ref, value, onChange },
    fieldState: { error },
  } = useController({ control, name: 'permissions' })

  return (
    <fieldset aria-describedby={error ? 'permissions-error' : undefined} className="space-y-2">
      <legend className="font-medium">Permisos</legend>
      <p className="text-sm text-muted">Administrar usuarios y roles es exclusivo de ADMIN.</p>
      {PERMISSION_RESOURCES.map(({ read, readLabel, write, writeLabel }, index) => (
        <div key={read} className="rounded-md border border-line bg-surface px-4 py-2">
          {[
            { permission: read, label: readLabel },
            { permission: write, label: writeLabel },
          ].map(({ permission, label }) => (
            <Checkbox
              key={permission}
              // El primero recibe el foco si falta elegir alguno.
              ref={index === 0 && permission === read ? ref : undefined}
              checked={value.includes(permission)}
              onChange={() => onChange(togglePermission(value, permission))}
            >
              {label}
            </Checkbox>
          ))}
        </div>
      ))}
      {error && (
        <p id="permissions-error" role="alert" className="text-sm text-danger">
          {error.message}
        </p>
      )}
    </fieldset>
  )
}
