import { useId, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode, type SyntheticEvent } from 'react'
import { Button } from './Button.tsx'

type ConfirmDialogProps = {
  title: string
  children: ReactNode
  confirmLabel: string
  isPending: boolean
  error?: string | null
  onConfirm: () => void
  onCancel: () => void
}

// Se monta solo cuando hay algo que confirmar: {item && <ConfirmDialog ... />}
export function ConfirmDialog({
  title,
  children,
  confirmLabel,
  isPending,
  error,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const bodyId = useId()

  // useLayoutEffect y no useEffect: su limpieza corre antes de quitar el <dialog> de la
  // página, y solo entonces close() puede devolver el foco al botón que lo abrió.
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    cancelRef.current?.focus()
    return () => dialog.close()
  }, [])

  function cancel() {
    if (!isPending) onCancel()
  }

  function confirm() {
    if (!isPending) onConfirm()
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Escape') return
    event.preventDefault()
    cancel()
  }

  // El navegador también puede cerrarlo por su cuenta (gesto «atrás» en Android).
  function handleClose(event: SyntheticEvent<HTMLDialogElement>) {
    const dialog = event.currentTarget
    // Ignora el cierre de la limpieza del effect: ya se desmontó o StrictMode lo reabrió.
    if (dialog.open || !dialog.isConnected) return
    if (isPending) dialog.showModal()
    else onCancel()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={bodyId}
      onKeyDown={handleKeyDown}
      onClose={handleClose}
      className="m-auto w-[calc(100%-2rem)] max-w-md overscroll-contain rounded-lg bg-surface p-6 text-ink shadow-xl backdrop:bg-ink/60"
    >
      <h2 id={titleId} className="text-xl">
        {title}
      </h2>
      <div id={bodyId} className="mt-2 space-y-2 wrap-break-word text-muted">
        {children}
      </div>
      {error && (
        <p role="alert" className="mt-4 rounded-md bg-danger-soft px-3 py-2 wrap-break-word text-danger">
          {error}
        </p>
      )}
      {/* aria-disabled y no disabled: un botón deshabilitado pierde el foco, y con él se iría el teclado. */}
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <Button ref={cancelRef} variant="secondary" aria-disabled={isPending} onClick={cancel}>
          Cancelar
        </Button>
        <Button variant="danger" aria-disabled={isPending} onClick={confirm}>
          {isPending ? 'Procesando…' : confirmLabel}
        </Button>
      </div>
    </dialog>
  )
}
