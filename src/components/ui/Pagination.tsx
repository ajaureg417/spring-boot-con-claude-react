import { useId } from 'react'
import type { PageInfo } from '../../schemas/page.ts'
import { Button } from './Button.tsx'
import { Select } from './Select.tsx'

const PAGE_SIZES = [10, 20, 50]

type PaginationProps = {
  page: PageInfo
  /** Recibe la página como se muestra: la primera es 1. */
  onPageChange: (page: number) => void
  onSizeChange: (size: number) => void
}

export function Pagination({ page, onPageChange, onSizeChange }: PaginationProps) {
  const sizeId = useId()
  const { size, number, totalElements, totalPages } = page

  const current = number + 1 // la API cuenta desde 0
  const isFirst = current <= 1
  const isLast = current >= totalPages
  const from = totalElements === 0 ? 0 : number * size + 1
  const to = Math.min(current * size, totalElements)

  // aria-disabled: al llegar al límite, el botón conserva el foco del teclado.
  return (
    <nav aria-label="Paginación" className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <p role="status" className="tabular-nums">
          {from} a {to} de {totalElements}
        </p>
        <div className="flex items-center gap-2">
          <label htmlFor={sizeId}>Por página</label>
          <Select
            id={sizeId}
            value={size}
            onChange={(event) => onSizeChange(Number(event.target.value))}
            className="w-auto!"
          >
            {PAGE_SIZES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </Select>
        </div>
      </div>
      <div className="flex gap-2">
        <Button variant="secondary" aria-disabled={isFirst} onClick={() => !isFirst && onPageChange(current - 1)}>
          Anterior
        </Button>
        <Button variant="secondary" aria-disabled={isLast} onClick={() => !isLast && onPageChange(current + 1)}>
          Siguiente
        </Button>
      </div>
    </nav>
  )
}
