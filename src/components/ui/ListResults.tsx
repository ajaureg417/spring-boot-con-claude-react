import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import type { Page } from '../../schemas/page.ts'
import { Button } from './Button.tsx'
import { EmptyState } from './EmptyState.tsx'
import { ErrorState } from './ErrorState.tsx'
import { Pagination } from './Pagination.tsx'
import { Skeleton } from './Skeleton.tsx'

type ListResultsProps<T> = {
  data: Page<T> | undefined
  error: Error | null
  /** Se ve la página anterior mientras llega la nueva. */
  isUpdating: boolean
  onRetry: () => void
  /** La página y el tamaño pedidos; la página empieza en 1. */
  query: { page: number; size: number }
  activeFilterCount: number
  onClearFilters: () => void
  onPageChange: (page: number) => void
  onSizeChange: (size: number) => void
  getPageSearch: (page: number) => string
  labels: { loadError: string; noMatches: string; empty: string }
  /** La tabla con los registros de la página. */
  children: (rows: T[]) => ReactNode
}

/** El contenido de un listado en cada estado: cargando, error, vacío, página inexistente y tabla. */
export function ListResults<T>({
  data,
  error,
  isUpdating,
  onRetry,
  query,
  activeFilterCount,
  onClearFilters,
  onPageChange,
  onSizeChange,
  getPageSearch,
  labels,
  children,
}: ListResultsProps<T>) {
  if (!data) {
    if (error) return <ErrorState title={labels.loadError} message={error.message} onRetry={onRetry} />
    return <Skeleton rows={query.size} />
  }

  const { totalElements, totalPages } = data.page
  if (totalElements === 0 && activeFilterCount > 0) {
    return (
      <EmptyState
        title={labels.noMatches}
        action={
          <Button variant="secondary" onClick={onClearFilters}>
            Limpiar filtros
          </Button>
        }
      >
        Cambia o quita alguno para ver más resultados.
      </EmptyState>
    )
  }
  if (totalElements === 0) return <EmptyState title={labels.empty} />

  // La página pedida ya no existe: se pasa a la última.
  if (!isUpdating && query.page > totalPages) {
    return (
      <>
        <Navigate to={{ search: getPageSearch(totalPages) }} replace />
        <Skeleton rows={query.size} />
      </>
    )
  }

  return (
    <div className="space-y-4">
      {error && <ErrorState title="No se pudo actualizar el listado" message={error.message} onRetry={onRetry} />}
      {children(data.content)}
      <Pagination page={data.page} onPageChange={onPageChange} onSizeChange={onSizeChange} />
    </div>
  )
}
