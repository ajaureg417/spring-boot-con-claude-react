import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import type { z } from 'zod'
import { PAGE_SIZES } from '../schemas/page.ts'
import { useDebouncedValue } from './useDebouncedValue.ts'
import { useDraft } from './useDraft.ts'

type Sort = { key: string; direction: 'asc' | 'desc' }
type BaseQuery = { page: number; size: number; sort?: Sort }
type Filters<Q extends BaseQuery> = Omit<Q, keyof BaseQuery>

type Options<Q extends BaseQuery> = {
  /** Describe la URL: un campo por filtro, más page, size y sort. */
  schema: z.ZodType<Q> & { shape: Record<string, unknown> }
  /** Filtros que se escriben letra a letra: la petición espera a que se termine. */
  textFilters: readonly (keyof Filters<Q>)[]
}

type NavigationOptions = {
  /** Cambia la URL sin sumar un paso al botón atrás. */
  replace?: boolean
}

// Un valor vacío se quita de la URL. Todo cambio vuelve a la página 1, salvo el de página.
function withChanges(params: URLSearchParams, changes: object): URLSearchParams {
  const next = new URLSearchParams(params)
  for (const [name, value] of Object.entries({ page: undefined, ...changes })) {
    if (value === undefined || value === '') next.delete(name)
    else next.set(name, String(value))
  }
  return next
}

const pageChange = (page: number) => ({ page: page === 1 ? undefined : page })

/** Filtros, orden y página de un listado. La URL es su único origen. */
export function useListFilters<Q extends BaseQuery>({ schema, textFilters }: Options<Q>) {
  const [searchParams, setSearchParams] = useSearchParams()
  const current = useMemo(() => schema.parse(Object.fromEntries(searchParams)), [schema, searchParams])
  const [filters, setDraft] = useDraft<Filters<Q>>(current)

  const filterNames = Object.keys(schema.shape).filter(
    (name) => !['page', 'size', 'sort'].includes(name),
  ) as (keyof Filters<Q>)[]

  // Mientras se escribe se mantiene la consulta anterior completa; lo demás se aplica al instante.
  const settled = useDebouncedValue(current)
  const query = textFilters.every((name) => current[name] === settled[name]) ? current : settled

  function update(changes: object, options?: NavigationOptions) {
    setSearchParams((previous) => withChanges(previous, changes), { ...options, preventScrollReset: true })
  }

  return {
    /** Valores actuales, para los campos del formulario. */
    filters,
    /** Lo que se pide a la API: espera a que se termine de escribir. */
    query,
    activeCount: filterNames.filter((name) => String(current[name] ?? '').trim() !== '').length,
    setFilters: (changes: Partial<Filters<Q>>, options?: NavigationOptions) => {
      setDraft({ ...filters, ...changes })
      update(changes, options)
    },
    clearFilters: () => update(Object.fromEntries(filterNames.map((name) => [name, undefined]))),
    setSort: ({ key, direction }: Sort) => update({ sort: `${key},${direction}` }),
    setPage: (page: number) => update(pageChange(page)),
    /** La URL de otra página con los mismos filtros, para <Navigate>. */
    getPageSearch: (page: number) => `?${withChanges(searchParams, pageChange(page))}`,
    setSize: (size: number) => update({ size: size === PAGE_SIZES[0] ? undefined : size }),
  }
}
