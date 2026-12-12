// Claves de React Query centralizadas: así invalidar una lista o un detalle
// usa siempre la misma clave. Agrega un bloque por recurso, p. ej.:
//
// products: {
//   all: ['products'] as const,
//   detail: (id: number | undefined) => ['products', id] as const,
// },
export const queryKeys = {
  session: ['session'] as const,
} as const
