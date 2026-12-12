import { useEffect, useState } from 'react'
import type { FlashType } from '../../stores/useFlashStore.ts'

const DURATION_MS = 5000

const STYLES: Record<FlashType, string> = {
  success: 'border-success bg-success-soft',
  error: 'border-danger bg-danger-soft',
}

type FlashMessageProps = {
  id: number
  type: FlashType
  text: string
  onDismiss: (id: number) => void
}

export function FlashMessage({ id, type, text, onDismiss }: FlashMessageProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [isFocused, setIsFocused] = useState(false)
  const isPaused = isHovered || isFocused

  // Temporizador del navegador: al pausar se limpia y al reanudar vuelve a contar completo.
  useEffect(() => {
    if (isPaused) return
    const timer = setTimeout(() => onDismiss(id), DURATION_MS)
    return () => clearTimeout(timer)
  }, [id, isPaused, onDismiss])

  return (
    <div
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      className={`pointer-events-auto flex items-start gap-2 rounded-md border py-1 pr-1 pl-4 shadow-lg motion-safe:animate-flash-in ${STYLES[type]}`}
    >
      <p className="min-w-0 flex-1 py-2 font-medium wrap-break-word">{text}</p>
      <button
        type="button"
        aria-label="Cerrar mensaje"
        onClick={() => onDismiss(id)}
        className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-md -outline-offset-2 hover:bg-surface"
      >
        <svg viewBox="0 0 16 16" aria-hidden="true" className="size-4 stroke-current stroke-2">
          <path d="M3 3l10 10M13 3L3 13" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  )
}
