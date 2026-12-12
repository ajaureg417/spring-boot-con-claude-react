import type { UseMutationResult } from '@tanstack/react-query'
import { useState } from 'react'
import { flushSync } from 'react-dom'
import { isNotFound } from '../lib/http.ts'
import { useFlashStore } from '../stores/useFlashStore.ts'

type Options<T> = {
  /** Cómo se nombra el registro en los mensajes: «el cliente Ana Pérez». */
  describe: (item: T) => string
  /** El modal ya se cerró: para salir de la página o mover el foco, cuyo botón ya no existe. */
  onGone: () => void
}

/** Eliminar un registro con ConfirmDialog: qué se va a eliminar, los mensajes y los errores. */
export function useConfirmDelete<T extends { id: number }>(
  mutation: UseMutationResult<void, Error, number>,
  { describe, onGone }: Options<T>,
) {
  const [item, setItem] = useState<T | null>(null)
  const showFlash = useFlashStore((state) => state.showFlash)

  function finish() {
    // flushSync: con el modal abierto, el resto de la página no puede recibir el foco.
    flushSync(() => setItem(null))
    onGone()
  }

  function confirm() {
    if (!item) return
    mutation.mutate(item.id, {
      onSuccess: () => {
        showFlash('success', `Se eliminó ${describe(item)}.`)
        finish()
      },
      onError: (error) => {
        if (!isNotFound(error)) return // el modal sigue abierto y muestra el motivo
        showFlash('error', `Otra persona ya había eliminado ${describe(item)}.`)
        finish()
      },
    })
  }

  return {
    item,
    ask: (next: T) => {
      mutation.reset() // sin el error del intento anterior
      setItem(next)
    },
    dialogProps: {
      isPending: mutation.isPending,
      error: mutation.error?.message,
      onConfirm: confirm,
      onCancel: () => setItem(null),
    },
  }
}
