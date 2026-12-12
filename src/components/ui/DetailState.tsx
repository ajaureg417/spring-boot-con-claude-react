import { isNotFound } from '../../lib/http.ts'
import { EmptyState } from './EmptyState.tsx'
import { ErrorState } from './ErrorState.tsx'
import { Skeleton } from './Skeleton.tsx'

type DetailStateProps = {
  /** undefined si la URL no trae un id válido. */
  id: number | undefined
  error: Error | null
  missingTitle: string
  errorTitle: string
  onRetry: () => void
}

/** Lo que se ve en la página de un registro mientras no hay registro: cargando, error o no existe. */
export function DetailState({ id, error, missingTitle, errorTitle, onRetry }: DetailStateProps) {
  if (id === undefined || isNotFound(error)) {
    return <EmptyState title={missingTitle}>Puede que lo hayan eliminado o que la dirección esté mal.</EmptyState>
  }
  if (error) return <ErrorState title={errorTitle} message={error.message} onRetry={onRetry} />
  return <Skeleton rows={7} />
}
