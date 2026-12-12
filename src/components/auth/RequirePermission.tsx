import { Outlet } from 'react-router'
import { useCurrentUser } from '../../hooks/useAuth.ts'
import { can, type Permission } from '../../lib/permissions.ts'
import { ForbiddenPage } from '../../pages/ForbiddenPage.tsx'

type RequirePermissionProps = {
  permission: Permission
}

// Se usa dentro de RequireAuth: aquí ya hay un usuario.
export function RequirePermission({ permission }: RequirePermissionProps) {
  const { data: user } = useCurrentUser()
  return can(user, permission) ? <Outlet /> : <ForbiddenPage />
}
