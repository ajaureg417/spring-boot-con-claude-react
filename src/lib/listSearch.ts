type ListQuery = {
  page: number
  size: number
  sort?: { key: string; direction: 'asc' | 'desc' }
  [filter: string]: unknown
}

/** Los parámetros de un listado como los espera la API: la página empieza en 0 y lo vacío no se envía. */
export function toListSearch({ page, size, sort, ...filters }: ListQuery): URLSearchParams {
  const params = new URLSearchParams({ page: String(page - 1), size: String(size) })
  if (sort) params.set('sort', `${sort.key},${sort.direction}`)
  for (const [name, value] of Object.entries(filters)) {
    const text = String(value ?? '').trim()
    if (text) params.set(name, text)
  }
  return params
}
