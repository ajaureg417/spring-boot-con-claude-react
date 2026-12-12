import { Badge } from '../ui/Badge.tsx'

export function CustomerStatusBadge({ active }: { active: boolean }) {
  return <Badge tone={active ? 'success' : 'neutral'}>{active ? 'Activo' : 'Inactivo'}</Badge>
}
