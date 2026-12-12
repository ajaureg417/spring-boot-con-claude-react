import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { customerQuerySchema, type CustomerFilters, type CustomerQuery } from '../schemas/customer.ts'
import { PAGE_SIZES } from '../schemas/page.ts'
import { useDebouncedValue } from './useDebouncedValue.ts'
import { useDraft } from './useDraft.ts'

type Changes = Record<string, string | number | boolean | undefined>

type NavigationOptions = {
  /** Cambia la URL sin sumar un paso al botón atrás. */
  replace?: boolean
}

const NO_FILTERS: Record<keyof CustomerFilters, undefined> = {
  search: undefined,
  active: undefined,
  city: undefined,
  birthFrom: undefined,
  birthTo: undefined,
  createdFrom: undefined,
  createdTo: undefined,
}
const FILTER_NAMES = Object.keys(NO_FILTERS) as (keyof CustomerFilters)[]

// Un valor vacío se quita de la URL. Todo cambio vuelve a la página 1, salvo el de página.
function withChanges(params: URLSearchParams, changes: Changes): URLSearchParams {
  const next = new URLSearchParams(params)
  for (const [name, value] of Object.entries({ page: undefined, ...changes })) {
    if (value === undefined || value === '') next.delete(name)
    else next.set(name, String(value))
  }
  return next
}

const pageChange = (page: number): Changes => ({ page: page === 1 ? undefined : page })

const isTextEqual = (a: CustomerQuery, b: CustomerQuery) => a.search === b.search && a.city === b.city

/** Filtros, orden y página del listado de clientes. La URL es su único origen. */
export function useCustomerFilters() {
  const [searchParams, setSearchParams] = useSearchParams()
  const current = useMemo(() => customerQuerySchema.parse(Object.fromEntries(searchParams)), [searchParams])

  const [search, setSearch] = useDraft(current.search)
  const [city, setCity] = useDraft(current.city)

  // Mientras se escribe se mantiene la consulta anterior completa; lo demás se aplica al instante.
  const settled = useDebouncedValue(current)
  const query = isTextEqual(current, settled) ? current : settled

  function update(changes: Changes, options?: NavigationOptions) {
    setSearchParams((previous) => withChanges(previous, changes), { ...options, preventScrollReset: true })
  }

  function setFilters(changes: CustomerFilters, options?: NavigationOptions) {
    if ('search' in changes) setSearch(changes.search)
    if ('city' in changes) setCity(changes.city)
    update(changes, options)
  }

  return {
    /** Valores actuales, para los campos del formulario. */
    filters: { ...current, search, city } as CustomerFilters,
    /** Lo que se pide a la API: espera a que se termine de escribir. */
    query,
    activeCount: FILTER_NAMES.filter((name) => String(current[name] ?? '').trim() !== '').length,
    setFilters,
    clearFilters: () => update(NO_FILTERS),
    setSort: ({ key, direction }: { key: string; direction: 'asc' | 'desc' }) =>
      update({ sort: `${key},${direction}` }),
    setPage: (page: number) => update(pageChange(page)),
    /** La URL de otra página con los mismos filtros, para <Navigate>. */
    getPageSearch: (page: number) => `?${withChanges(searchParams, pageChange(page))}`,
    setSize: (size: number) => update({ size: size === PAGE_SIZES[0] ? undefined : size }),
  }
}
