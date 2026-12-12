import type { Role } from '../../schemas/auth.ts'
import { Badge } from '../ui/Badge.tsx'

export function RoleBadge({ role }: { role: Role }) {
  return <Badge tone={role === 'ADMIN' ? 'accent' : 'neutral'}>{role}</Badge>
}

export function UserStatusBadge({ enabled }: { enabled: boolean }) {
  return <Badge tone={enabled ? 'success' : 'neutral'}>{enabled ? 'Habilitado' : 'Deshabilitado'}</Badge>
}
