import type { CustomerQuery } from '../schemas/customer.ts'
import type { UserQuery } from '../schemas/user.ts'

// Claves de React Query centralizadas: así invalidar una lista o un detalle usa siempre la
// misma clave. Un bloque por recurso; `all` es el prefijo de sus listas y detalles.
export const queryKeys = {
  session: ['session'] as const,
  customers: {
    all: ['customers'] as const,
    lists: ['customers', 'list'] as const,
    list: (query: CustomerQuery) => ['customers', 'list', query] as const,
    detail: (id: number | undefined) => ['customers', 'detail', id] as const,
  },
  users: {
    all: ['users'] as const,
    lists: ['users', 'list'] as const,
    list: (query: UserQuery) => ['users', 'list', query] as const,
    detail: (id: number | undefined) => ['users', 'detail', id] as const,
    activeAdminCount: ['users', 'activeAdminCount'] as const,
  },
} as const
