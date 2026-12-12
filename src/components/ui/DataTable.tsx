import type { Key, ReactNode } from 'react'

export type Sort = {
  key: string
  direction: 'asc' | 'desc'
}

export type Column<T> = {
  key: string
  header: ReactNode
  render: (row: T) => ReactNode
  /** Campo de orden de la API. Sin él, la columna no se puede ordenar. */
  sortKey?: string
  align?: 'left' | 'right'
}

type DataTableProps<T> = {
  /** Describe la tabla a lectores de pantalla. */
  caption: string
  columns: Column<T>[]
  rows: T[]
  getRowKey: (row: T) => Key
  sort?: Sort
  onSortChange?: (sort: Sort) => void
  /** Atenúa los datos anteriores mientras llegan los nuevos. */
  isUpdating?: boolean
}

const ARIA_SORT = { asc: 'ascending', desc: 'descending' } as const

// La primera columna queda fija al desplazar la tabla en horizontal (móvil). Los bordes van
// en las celdas, con border-separate: si no, el fondo de la columna fija los tapa.
const FIRST_COLUMN = 'first:sticky first:left-0 first:min-w-36 first:whitespace-normal'

export function DataTable<T>({
  caption,
  columns,
  rows,
  getRowKey,
  sort,
  onSortChange,
  isUpdating = false,
}: DataTableProps<T>) {
  function toggleSort(key: string) {
    const isAscending = sort?.key === key && sort.direction === 'asc'
    onSortChange?.({ key, direction: isAscending ? 'desc' : 'asc' })
  }

  return (
    <div className="overflow-x-auto rounded-md border border-line bg-surface">
      <table aria-busy={isUpdating} className="w-full border-separate border-spacing-0 text-left whitespace-nowrap">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map(({ key, header, sortKey, align }) => {
              const direction = sortKey !== undefined && sort?.key === sortKey ? sort.direction : undefined
              return (
                <th
                  key={key}
                  scope="col"
                  aria-sort={direction && ARIA_SORT[direction]}
                  className={`border-b border-line-strong bg-surface font-semibold ${FIRST_COLUMN} ${sortKey ? '' : 'px-4 py-3'} ${align === 'right' ? 'text-right' : ''}`}
                >
                  {sortKey === undefined ? (
                    header
                  ) : (
                    <button
                      type="button"
                      onClick={() => toggleSort(sortKey)}
                      className={`flex w-full cursor-pointer items-center gap-2 px-4 py-3 -outline-offset-4 hover:bg-petrol-soft ${align === 'right' ? 'justify-end' : ''}`}
                    >
                      {header}
                      <SortIcon direction={direction} />
                    </button>
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody className={isUpdating ? 'opacity-50' : ''}>
          {rows.map((row) => (
            <tr key={getRowKey(row)} className="group">
              {columns.map(({ key, render, align }) => (
                <td
                  key={key}
                  className={`border-b border-line bg-surface px-4 py-3 group-last:border-b-0 group-hover:bg-canvas ${FIRST_COLUMN} ${align === 'right' ? 'text-right' : ''}`}
                >
                  {render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function SortIcon({ direction }: { direction: Sort['direction'] | undefined }) {
  return (
    <svg viewBox="0 0 10 14" aria-hidden="true" className="h-3.5 w-2.5 shrink-0">
      <path d="M5 0l4 5H1z" className={direction === 'asc' ? 'fill-petrol' : 'fill-line-strong opacity-50'} />
      <path d="M5 14l4-5H1z" className={direction === 'desc' ? 'fill-petrol' : 'fill-line-strong opacity-50'} />
    </svg>
  )
}
