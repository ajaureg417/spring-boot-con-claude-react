import { Badge } from '../ui/Badge.tsx'

export function RoleBadge({ role }: { role: string }) {
  return <Badge tone={role === 'ADMIN' ? 'accent' : 'neutral'}>{role}</Badge>
}

export function UserStatusBadge({ enabled }: { enabled: boolean }) {
  return <Badge tone={enabled ? 'success' : 'neutral'}>{enabled ? 'Habilitado' : 'Deshabilitado'}</Badge>
}
