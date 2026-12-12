import { Button } from './Button.tsx'

type ErrorStateProps = {
  title: string
  message: string
  onRetry?: () => void
}

export function ErrorState({ title, message, onRetry }: ErrorStateProps) {
  return (
    <div className="space-y-3 rounded-md border border-danger bg-danger-soft px-6 py-10">
      <div role="alert" className="space-y-1">
        <p className="text-lg font-semibold">{title}</p>
        <p>{message}</p>
      </div>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry}>
          Reintentar
        </Button>
      )}
    </div>
  )
}
