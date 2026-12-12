import { useId, useLayoutEffect, useRef, type MouseEvent, type ReactNode, type SyntheticEvent } from 'react'
import { Button } from '../ui/Button.tsx'

type FilterDrawerProps = {
  title: string
  children: ReactNode
  onClose: () => void
}

// Panel de filtros en móvil. Se monta solo mientras está abierto.
export function FilterDrawer({ title, children, onClose }: FilterDrawerProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  // Como en ConfirmDialog: la limpieza debe correr antes de quitar el <dialog> para devolver el foco.
  useLayoutEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    dialog.showModal()
    return () => dialog.close()
  }, [])

  // Escape y el gesto «atrás» cierran el <dialog> por su cuenta: aquí solo se avisa.
  function handleClose(event: SyntheticEvent<HTMLDialogElement>) {
    const dialog = event.currentTarget
    if (!dialog.open && dialog.isConnected) onClose()
  }

  // El contenido cubre todo el panel: si el clic llega al <dialog>, fue en el fondo.
  function handleClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) onClose()
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={handleClose}
      onClick={handleClick}
      className="m-0 h-dvh max-h-none w-80 max-w-[calc(100%-3rem)] overscroll-contain bg-surface text-ink shadow-xl backdrop:bg-ink/60"
    >
      <div className="flex min-h-full flex-col gap-6 p-4">
        <h2 id={titleId} className="text-xl">
          {title}
        </h2>
        <div className="flex-1 space-y-4">{children}</div>
        <Button onClick={onClose}>Ver resultados</Button>
      </div>
    </dialog>
  )
}
