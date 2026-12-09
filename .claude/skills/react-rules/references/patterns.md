# Patrones verificados

Plantillas de cada capa del stack, con un recurso de ejemplo (`Product`). Todo
este código compila con `npm run build` y pasa `npm run lint` en un proyecto
generado por `scripts/create_project.sh`. Al crear un recurso nuevo, copia el
patrón y cambia nombres y campos; no inventes otra forma de hacer lo mismo.

## Contenido

1. [Checklist para un recurso nuevo](#1-checklist-para-un-recurso-nuevo)
2. [Esquema Zod](#2-esquema-zod)
3. [Servicio](#3-servicio)
4. [Claves y hooks de React Query](#4-claves-y-hooks-de-react-query)
5. [Store de Zustand](#5-store-de-zustand)
6. [Formulario (React Hook Form + Zod)](#6-formulario-react-hook-form--zod)
7. [Lista con useMemo y key estable](#7-lista-con-usememo-y-key-estable)
8. [Páginas](#8-páginas)
9. [Rutas y menú](#9-rutas-y-menú)
10. [Custom hooks](#10-custom-hooks)
11. [Cookies, sesión y CSRF](#11-cookies-sesión-y-csrf)
12. [Zod: parse vs safeParse](#12-zod-parse-vs-safeparse)

## 1. Checklist para un recurso nuevo

| Paso | Archivo |
|---|---|
| Esquema de la API + esquema del formulario + tipos | `src/schemas/{recurso}.ts` |
| Funciones que llaman a la API | `src/services/{recurso}Service.ts` |
| Claves de cache | bloque nuevo en `src/lib/queryKeys.ts` |
| Hooks de datos (`useX`, `useCreateX`...) | `src/hooks/use{Recursos}.ts` |
| Componentes presentacionales | `src/components/{recurso}/` |
| Páginas (lista, crear, editar...) | `src/pages/` |
| Rutas y entrada del menú | `src/App.tsx`, `NAV_ITEMS` en `Navbar.tsx` |

Después: `npm run build` y `npm run lint`.

## 2. Esquema Zod

Dos esquemas por recurso: lo que **devuelve la API** (se valida con `parse`
dentro de `lib/http.ts`) y lo que **escribe el usuario** (lo valida el
formulario). Los tipos salen con `z.infer`; no escribas interfaces a mano que
repitan el esquema.

```ts
// src/schemas/product.ts
import { z } from 'zod'

// Lo que devuelve la API: se valida en lib/http.ts con parse.
export const productSchema = z.object({
  id: z.number().int(),
  name: z.string(),
  description: z.string().nullable(),
  price: z.number(),
  stock: z.number().int(),
})

export const productListSchema = z.array(productSchema)

export type Product = z.infer<typeof productSchema>

// Lo que el usuario escribe en el formulario: reglas y mensajes en español.
export const productFormSchema = z.object({
  name: z.string().trim().min(3, 'El nombre debe tener al menos 3 caracteres'),
  description: z.string().trim().max(500, 'La descripción admite hasta 500 caracteres'),
  price: z.number({ error: 'Ingresa un precio' }).positive('El precio debe ser mayor que 0'),
  stock: z
    .number({ error: 'Ingresa el stock' })
    .int('El stock debe ser un número entero')
    .min(0, 'El stock no puede ser negativo'),
})

export type ProductFormValues = z.infer<typeof productFormSchema>

// Función pura: convierte un producto de la API en valores iniciales del formulario.
export function toProductFormValues(product: Product): ProductFormValues {
  return {
    name: product.name,
    description: product.description ?? '',
    price: product.price,
    stock: product.stock,
  }
}
```

Notas de Zod 4:
- Formatos como funciones de primer nivel: `z.email()`, `z.url()`, `z.uuid()`,
  `z.iso.datetime()` (con `{ local: true }` si el backend envía `LocalDateTime`
  sin zona, como Spring). No uses `z.string().email()`.
- El mensaje de error de tipo se pasa con `{ error: '...' }`
  (`z.number({ error: 'Ingresa un precio' })`); también cubre el `NaN` que
  produce un input numérico vacío.
- Opcional vs nulo: `.optional()` (puede faltar), `.nullable()` (puede ser
  `null`), `.nullish()` (ambos). Para valores por defecto: `.default(x)`.
- Validaciones entre campos: `.refine((data) => data.password === data.confirm,
  { message: 'Las contraseñas no coinciden', path: ['confirm'] })`.
- Enumeraciones: `z.enum(['ADMIN', 'USER'])` y su tipo con `z.infer`.

## 3. Servicio

Funciones TypeScript normales, sin React: reciben datos, llaman a `http` con el
esquema de la respuesta y devuelven datos ya validados. Las de lectura aceptan
`signal` para que React Query pueda cancelar peticiones obsoletas.

```ts
// src/services/productService.ts
import { http } from '../lib/http.ts'
import { productListSchema, productSchema, type Product, type ProductFormValues } from '../schemas/product.ts'

const BASE_PATH = '/api/products'

export function getProducts(signal?: AbortSignal): Promise<Product[]> {
  return http.get(BASE_PATH, productListSchema, signal)
}

export function getProduct(id: number, signal?: AbortSignal): Promise<Product> {
  return http.get(`${BASE_PATH}/${id}`, productSchema, signal)
}

export function createProduct(values: ProductFormValues): Promise<Product> {
  return http.post(BASE_PATH, values, productSchema)
}

export function updateProduct(id: number, values: ProductFormValues): Promise<Product> {
  return http.put(`${BASE_PATH}/${id}`, values, productSchema)
}

export function deleteProduct(id: number): Promise<void> {
  return http.delete(`${BASE_PATH}/${id}`)
}
```

`lib/http.ts` (incluido en la plantilla) se encarga de la URL base,
`credentials: 'include'`, el header CSRF, los errores (`HttpError` con `status`
y el mensaje del backend) y el `parse` de Zod. No llames a `fetch` directamente
desde componentes ni hooks.

## 4. Claves y hooks de React Query

Claves centralizadas: un bloque por recurso. Invalidar `products.all`
(`['products']`) invalida también los detalles (`['products', id]`) porque
comparten prefijo.

```ts
// src/lib/queryKeys.ts
export const queryKeys = {
  products: {
    all: ['products'] as const,
    detail: (id: number | undefined) => ['products', id] as const,
  },
} as const
```

Un hook por operación. Las páginas los usan; los componentes de
`components/` nunca llaman a la API.

```ts
// src/hooks/useProducts.ts
import { skipToken, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '../lib/queryKeys.ts'
import type { ProductFormValues } from '../schemas/product.ts'
import {
  createProduct,
  deleteProduct,
  getProduct,
  getProducts,
  updateProduct,
} from '../services/productService.ts'

export function useProducts() {
  return useQuery({
    queryKey: queryKeys.products.all,
    queryFn: ({ signal }) => getProducts(signal),
  })
}

// skipToken: la query no corre hasta que haya un id válido (en lugar de llamar
// al hook dentro de un if, que rompería las reglas de los hooks).
export function useProduct(id: number | undefined) {
  return useQuery({
    queryKey: queryKeys.products.detail(id),
    queryFn: id === undefined ? skipToken : ({ signal }) => getProduct(id, signal),
  })
}

export function useCreateProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createProduct,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.products.all }),
  })
}

export function useUpdateProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, values }: { id: number; values: ProductFormValues }) => updateProduct(id, values),
    onSuccess: (product) => {
      queryClient.setQueryData(queryKeys.products.detail(product.id), product)
      return queryClient.invalidateQueries({ queryKey: queryKeys.products.all })
    },
  })
}

export function useDeleteProduct() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.products.all }),
  })
}
```

Cómo usarlos:
- `isPending` = todavía no hay datos (carga inicial); `isFetching` = hay una
  petición en curso, aunque ya se muestren datos. Muestra el "Cargando…" con
  `isPending`.
- Después de comprobar `isPending` e `isError`, TypeScript ya sabe que `data`
  está definido.
- Para efectos tras una mutación que dependen de la pantalla (navegar, cerrar un
  modal), pasa callbacks en `mutate(values, { onSuccess })`; lo que siempre debe
  pasar (invalidar cache) va en el `onSuccess` del hook.
- Para una query que depende de otra o de un dato opcional: `skipToken` o
  `enabled: condición`, nunca el hook dentro de un `if`.

## 5. Store de Zustand

Solo para estado **del cliente** compartido por componentes lejanos (carrito,
tema, preferencias, datos de la sesión en memoria). Los datos del servidor van
en React Query, no aquí.

```ts
// src/stores/useCartStore.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Product } from '../schemas/product.ts'

type CartItem = {
  productId: number
  name: string
  price: number
  quantity: number
}

type CartState = {
  items: CartItem[]
  addItem: (product: Product) => void
  removeItem: (productId: number) => void
  clear: () => void
}

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItem: (product) =>
        set((state) => {
          const exists = state.items.some((item) => item.productId === product.id)
          return {
            items: exists
              ? state.items.map((item) =>
                  item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item,
                )
              : [...state.items, { productId: product.id, name: product.name, price: product.price, quantity: 1 }],
          }
        }),
      removeItem: (productId) =>
        set((state) => ({ items: state.items.filter((item) => item.productId !== productId) })),
      clear: () => set({ items: [] }),
    }),
    { name: 'cart' }, // clave en localStorage
  ),
)

// Selectores reutilizables: devuelven primitivos, así no provocan renders de más.
export const selectCartCount = (state: CartState) =>
  state.items.reduce((total, item) => total + item.quantity, 0)
export const selectCartTotal = (state: CartState) =>
  state.items.reduce((total, item) => total + item.price * item.quantity, 0)
```

Lectura con selectores:

```tsx
// src/components/layout/CartBadge.tsx
import { useShallow } from 'zustand/react/shallow'
import { formatPrice } from '../../lib/format.ts'
import { selectCartCount, selectCartTotal, useCartStore } from '../../stores/useCartStore.ts'

export function CartBadge() {
  // Selectores que devuelven primitivos: el componente solo se vuelve a
  // renderizar cuando cambia ese número.
  const count = useCartStore(selectCartCount)
  const total = useCartStore(selectCartTotal)
  // Si el selector arma un objeto nuevo, useShallow evita renders infinitos.
  const { clear } = useCartStore(useShallow((state) => ({ clear: state.clear })))

  return (
    <p className="text-sm text-slate-600">
      {count} artículos · {formatPrice(total)}{' '}
      <button type="button" onClick={clear} className="text-indigo-600 hover:underline">
        Vaciar
      </button>
    </p>
  )
}
```

- `useCartStore((s) => s.items)` → bien (misma referencia mientras no cambie).
- `useCartStore()` sin selector → el componente se renderiza con cualquier
  cambio del store. Evítalo.
- `useCartStore((s) => ({ a: s.a, b: s.b }))` sin `useShallow` → objeto nuevo
  en cada llamada; en Zustand 5 provoca un bucle de renders. Usa `useShallow` o
  dos selectores.
- Las acciones nunca mutan: `set((state) => ({ items: [...state.items, x] }))`.
- Fuera de React (en un servicio o un handler no React):
  `useCartStore.getState().clear()`.

## 6. Formulario (React Hook Form + Zod)

El componente del formulario solo valida y emite `onSubmit` con valores
tipados; la página decide qué hacer (crear, actualizar, navegar).

```tsx
// src/components/products/ProductForm.tsx
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { productFormSchema, type ProductFormValues } from '../../schemas/product.ts'
import { Button } from '../ui/Button.tsx'
import { FormField } from '../ui/FormField.tsx'
import { Input } from '../ui/Input.tsx'

type ProductFormProps = {
  defaultValues?: ProductFormValues
  onSubmit: (values: ProductFormValues) => void
  isSubmitting?: boolean
  submitLabel?: string
}

const EMPTY_VALUES: ProductFormValues = { name: '', description: '', price: 0, stock: 0 }

export function ProductForm({
  defaultValues = EMPTY_VALUES,
  onSubmit,
  isSubmitting = false,
  submitLabel = 'Guardar',
}: ProductFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues,
  })

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex max-w-md flex-col gap-4">
      <FormField label="Nombre" htmlFor="name" error={errors.name?.message}>
        <Input id="name" aria-invalid={errors.name ? true : undefined} {...register('name')} />
      </FormField>

      <FormField label="Descripción" htmlFor="description" error={errors.description?.message}>
        <Input id="description" aria-invalid={errors.description ? true : undefined} {...register('description')} />
      </FormField>

      <FormField label="Precio" htmlFor="price" error={errors.price?.message}>
        <Input
          id="price"
          type="number"
          step="0.01"
          aria-invalid={errors.price ? true : undefined}
          {...register('price', { valueAsNumber: true })}
        />
      </FormField>

      <FormField label="Stock" htmlFor="stock" error={errors.stock?.message}>
        <Input
          id="stock"
          type="number"
          aria-invalid={errors.stock ? true : undefined}
          {...register('stock', { valueAsNumber: true })}
        />
      </FormField>

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Guardando…' : submitLabel}
      </Button>
    </form>
  )
}
```

- Números: `register('price', { valueAsNumber: true })` + `z.number()` en el esquema.
- Checkbox: `register('active')` + `z.boolean()`; select: `register('role')` +
  `z.enum([...])`.
- `noValidate` en el `<form>` para que se vean los mensajes de Zod y no los del navegador.
- Cada input tiene `id` igual al `htmlFor` de su `label` (accesibilidad).
- **Editar un registro**: no hagas `useEffect(() => reset(data), [data])`.
  Renderiza el formulario cuando el dato ya llegó y dale `key={id}`: se monta
  con los `defaultValues` correctos y, si cambia el id, se vuelve a montar (ver
  `ProductEditPage` abajo).
- Errores del servidor en un campo concreto: `setError('name', { message })`
  desde el `onError` de la mutación (requiere recibir `setError` o mover el
  manejo al formulario).

## 7. Lista con useMemo y key estable

```tsx
// src/components/products/ProductList.tsx
import { useMemo } from 'react'
import type { Product } from '../../schemas/product.ts'
import { ProductCard } from './ProductCard.tsx'

type ProductListProps = {
  products: Product[]
  search: string
  onDelete: (id: number) => void
}

export function ProductList({ products, search, onDelete }: ProductListProps) {
  // Dato derivado: se calcula en el render. useMemo porque filtrar y ordenar
  // una lista grande en cada render (p. ej. al escribir) es costoso.
  const visibleProducts = useMemo(() => {
    const term = search.trim().toLowerCase()
    return products
      .filter((product) => product.name.toLowerCase().includes(term))
      .toSorted((a, b) => a.name.localeCompare(b.name))
  }, [products, search])

  if (visibleProducts.length === 0) {
    return <p className="text-slate-500">No hay productos que coincidan con la búsqueda.</p>
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {visibleProducts.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} onDelete={onDelete} />
        </li>
      ))}
    </ul>
  )
}
```
```tsx
// src/components/products/ProductCard.tsx
import { Link } from 'react-router'
import { formatPrice } from '../../lib/format.ts'
import type { Product } from '../../schemas/product.ts'
import { Button } from '../ui/Button.tsx'

type ProductCardProps = {
  product: Product
  onDelete: (id: number) => void
}

export function ProductCard({ product, onDelete }: ProductCardProps) {
  return (
    <article className="flex h-full flex-col gap-2 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-lg font-semibold">{product.name}</h2>
      {product.description && <p className="text-sm text-slate-600">{product.description}</p>}
      <p className="font-medium">{formatPrice(product.price)}</p>
      <p className="text-sm text-slate-500">Stock: {product.stock}</p>
      <div className="mt-auto flex gap-2">
        <Link
          to={`/products/${product.id}/edit`}
          className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-50"
        >
          Editar
        </Link>
        <Button variant="danger" onClick={() => onDelete(product.id)}>
          Eliminar
        </Button>
      </div>
    </article>
  )
}
```

- `key={product.id}`: estable y única. El índice solo si la lista nunca se
  reordena, filtra ni cambia.
- `toSorted()` devuelve una copia; `sort()` mutaría el array que viene por props.
- El componente avisa al padre con `onDelete(id)` desde el handler del click.
- Funciones de formato puras en `lib/` (`lib/format.ts`):

```ts
// src/lib/format.ts
// Se crea una vez a nivel de módulo; formatPrice es una función pura.
const priceFormatter = new Intl.NumberFormat('es', { style: 'currency', currency: 'USD' })

export function formatPrice(value: number): string {
  return priceFormatter.format(value)
}
```

## 8. Páginas

La página orquesta: lee la URL, llama a los hooks de datos, define los
handlers y reparte props. Todos los hooks van arriba, antes de cualquier
`return` anticipado, y cubre los estados cargando / error / vacío / datos.

Lista con filtro en la URL:

```tsx
// src/pages/ProductsPage.tsx
import type { ChangeEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ProductList } from '../components/products/ProductList.tsx'
import { Input } from '../components/ui/Input.tsx'
import { useDeleteProduct, useProducts } from '../hooks/useProducts.ts'

export function ProductsPage() {
  // Todos los hooks arriba, antes de cualquier return anticipado.
  const [searchParams, setSearchParams] = useSearchParams()
  const { data: products, isPending, isError, error } = useProducts()
  const deleteProduct = useDeleteProduct()

  // El filtro vive en la URL (?q=...): se puede compartir y sobrevive a recargar.
  const search = searchParams.get('q') ?? ''

  function handleSearchChange(event: ChangeEvent<HTMLInputElement>) {
    const q = event.target.value
    setSearchParams(q ? { q } : {}, { replace: true })
  }

  function handleDelete(id: number) {
    if (window.confirm('¿Eliminar este producto?')) deleteProduct.mutate(id)
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-bold">Productos</h1>
        <Link
          to="/products/new"
          className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          Nuevo producto
        </Link>
      </div>

      <div className="flex max-w-sm flex-col gap-1">
        <label htmlFor="search" className="text-sm font-medium text-slate-700">
          Buscar
        </label>
        <Input id="search" type="search" value={search} onChange={handleSearchChange} />
      </div>

      {deleteProduct.isError && (
        <p role="alert" className="text-red-600">
          {deleteProduct.error.message}
        </p>
      )}

      {isPending ? (
        <p className="text-slate-500">Cargando productos…</p>
      ) : isError ? (
        <p role="alert" className="text-red-600">
          No se pudieron cargar los productos: {error.message}
        </p>
      ) : (
        <ProductList products={products} search={search} onDelete={handleDelete} />
      )}
    </section>
  )
}
```

Crear (la navegación va en el handler, tras el éxito de la mutación):

```tsx
// src/pages/ProductCreatePage.tsx
import { useNavigate } from 'react-router'
import { ProductForm } from '../components/products/ProductForm.tsx'
import { useCreateProduct } from '../hooks/useProducts.ts'
import type { ProductFormValues } from '../schemas/product.ts'

export function ProductCreatePage() {
  const navigate = useNavigate()
  const createProduct = useCreateProduct()

  // La navegación es consecuencia del envío: va en el handler, no en un effect.
  function handleSubmit(values: ProductFormValues) {
    createProduct.mutate(values, { onSuccess: () => navigate('/products') })
  }

  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-bold">Nuevo producto</h1>
      <ProductForm onSubmit={handleSubmit} isSubmitting={createProduct.isPending} submitLabel="Crear producto" />
      {createProduct.isError && (
        <p role="alert" className="text-red-600">
          {createProduct.error.message}
        </p>
      )}
    </section>
  )
}
```

Editar (reset del formulario con `key`):

```tsx
// src/pages/ProductEditPage.tsx
import { Link, useNavigate, useParams } from 'react-router'
import { ProductForm } from '../components/products/ProductForm.tsx'
import { useProduct, useUpdateProduct } from '../hooks/useProducts.ts'
import { toProductFormValues, type ProductFormValues } from '../schemas/product.ts'

export function ProductEditPage() {
  const { id } = useParams()
  const productId = Number(id)
  const isValidId = Number.isInteger(productId) && productId > 0

  const navigate = useNavigate()
  const { data: product, isPending, isError, error } = useProduct(isValidId ? productId : undefined)
  const updateProduct = useUpdateProduct()

  function handleSubmit(values: ProductFormValues) {
    updateProduct.mutate({ id: productId, values }, { onSuccess: () => navigate('/products') })
  }

  if (!isValidId) {
    return (
      <section className="space-y-4">
        <h1 className="text-3xl font-bold">Producto no válido</h1>
        <Link to="/products" className="text-indigo-600 hover:underline">
          Volver a productos
        </Link>
      </section>
    )
  }

  if (isPending) return <p className="text-slate-500">Cargando producto…</p>

  if (isError) {
    return (
      <p role="alert" className="text-red-600">
        No se pudo cargar el producto: {error.message}
      </p>
    )
  }

  return (
    <section className="space-y-6">
      <h1 className="text-3xl font-bold">Editar {product.name}</h1>
      {/* key: si cambia el producto, el formulario se monta de nuevo con sus valores
          (sin useEffect + reset). */}
      <ProductForm
        key={product.id}
        defaultValues={toProductFormValues(product)}
        onSubmit={handleSubmit}
        isSubmitting={updateProduct.isPending}
        submitLabel="Guardar cambios"
      />
      {updateProduct.isError && (
        <p role="alert" className="text-red-600">
          {updateProduct.error.message}
        </p>
      )}
    </section>
  )
}
```

## 9. Rutas y menú

Rutas anidadas bajo el `Layout` en `src/App.tsx`:

```tsx
// src/App.tsx (fragmento)
const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      {
        path: 'products',
        children: [
          { index: true, element: <ProductsPage /> },
          { path: 'new', element: <ProductCreatePage /> },
          { path: ':id/edit', element: <ProductEditPage /> },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
```

Entrada en el menú (`src/components/layout/Navbar.tsx`):

```tsx
const NAV_ITEMS: NavItem[] = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/products', label: 'Productos' },
]
```

- Navegar al hacer click: `<Link to="...">`. Navegar como consecuencia de una
  acción: `navigate()` dentro del handler o del `onSuccess`, nunca en el render.
- Parámetros: `useParams()` devuelve strings; conviértelos y valida
  (`Number(id)`, `Number.isInteger`) antes de usarlos.
- Filtros compartibles: `useSearchParams()`; si necesitas validar varios
  parámetros, pásalos por un esquema Zod con `safeParse`.
- Ruta protegida: un componente `RequireAuth` que lee la sesión (query
  `useCurrentUser`) y devuelve `<Navigate to="/login" replace />` si no hay
  usuario, o `<Outlet />` si lo hay; úsalo como `element` de una ruta padre.

## 10. Custom hooks

Un custom hook empieza por `use`, solo llama hooks en su nivel superior y
devuelve lo que el componente necesita. De UI (incluido en la plantilla):

```ts
// src/hooks/useToggle.ts
import { useCallback, useState } from 'react'

export function useToggle(initialValue = false) {
  const [value, setValue] = useState(initialValue)
  const toggle = useCallback(() => setValue((prev) => !prev), [])
  return [value, toggle, setValue] as const
}
```

Effect legítimo (timer con limpieza), útil para no filtrar en cada tecla:

```ts
// src/hooks/useDebouncedValue.ts
import { useEffect, useState } from 'react'

// Effect legítimo: sincroniza con un sistema externo (un timer) y lo limpia.
export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setDebouncedValue(value), delayMs)
    return () => window.clearTimeout(timeoutId)
  }, [value, delayMs])

  return debouncedValue
}
```

Uso: `const debouncedSearch = useDebouncedValue(search)` y pasar
`debouncedSearch` a la lista.

Suscripción a una API del navegador con `useSyncExternalStore` (en lugar de
`useState` + `useEffect` con listeners):

```ts
// src/hooks/useOnlineStatus.ts
import { useSyncExternalStore } from 'react'

// subscribe se declara fuera del hook: misma función en cada render → React no
// vuelve a suscribirse.
function subscribe(callback: () => void) {
  window.addEventListener('online', callback)
  window.addEventListener('offline', callback)
  return () => {
    window.removeEventListener('online', callback)
    window.removeEventListener('offline', callback)
  }
}

export function useOnlineStatus(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => navigator.onLine, // valor en el cliente
    () => true, // valor en el servidor (SSR)
  )
}
```

## 11. Cookies, sesión y CSRF

`lib/http.ts` ya está preparado para un backend con sesión por cookie y
Spring Security:

- `credentials: 'include'` en cada `fetch`: el navegador envía y guarda la
  cookie de sesión (`JSESSIONID`) y la del token CSRF.
- En peticiones que no son `GET`, lee la cookie `XSRF-TOKEN` y la envía en el
  header `X-XSRF-TOKEN`, que es lo que espera `CookieCsrfTokenRepository` de
  Spring Security.
- El proxy de `vite.config.ts` reenvía `/api` a `http://localhost:8080`, así el
  navegador ve un solo origen (`localhost:5173`) y no hace falta CORS. Si
  cambias a otra URL con `VITE_API_URL`, el backend debe permitir CORS con
  credenciales para ese origen.
- La cookie `XSRF-TOKEN` debe ser legible desde JavaScript: en el backend,
  `CookieCsrfTokenRepository.withHttpOnlyFalse()` (o la configuración para SPA
  que indique la documentación de Spring Security de tu versión).
- El token llega en la primera respuesta que lo genera; si el primer POST (p.
  ej. el login) falla con 403, haz antes un `GET` que lo emita (por ejemplo,
  pidiendo la sesión actual al cargar la app).
- Nunca guardes tokens de sesión ni contraseñas en `localStorage` ni en un
  store de Zustand persistido. El usuario actual se obtiene con una query
  (`useCurrentUser` → `GET /api/auth/me`), y al cerrar sesión se limpia el
  cache con `queryClient.clear()` en el `onSuccess` de la mutación de logout.

Login de ejemplo con los mismos patrones (esquema, servicio, hook):

```ts
// src/schemas/auth.ts
export const loginSchema = z.object({
  email: z.email('Ingresa un email válido'),
  password: z.string().min(1, 'Ingresa tu contraseña'),
})
export type LoginValues = z.infer<typeof loginSchema>

export const userSchema = z.object({ id: z.number(), email: z.email(), name: z.string() })
export type User = z.infer<typeof userSchema>

// src/services/authService.ts
export const login = (values: LoginValues) => http.post('/api/auth/login', values, userSchema)
export const getCurrentUser = (signal?: AbortSignal) => http.get('/api/auth/me', userSchema, signal)
export const logout = () => http.post('/api/auth/logout', undefined, z.unknown())
```

## 12. Zod: parse vs safeParse

- `schema.parse(data)`: lanza si el dato no cumple. Úsalo cuando un dato
  inválido es un bug (respuestas de la API; ya lo hace `lib/http.ts`, y React
  Query muestra el error).
- `schema.safeParse(data)`: devuelve `{ success, data, error }`. Úsalo cuando tú
  decides qué hacer si falla: datos de `localStorage`, query params, mensajes
  de un WebSocket.

```ts
// src/lib/storage.ts
import type { z } from 'zod'

export function readStorage<T>(key: string, schema: z.ZodType<T>, fallback: T): T {
  const raw = localStorage.getItem(key)
  if (raw === null) return fallback
  try {
    const result = schema.safeParse(JSON.parse(raw))
    return result.success ? result.data : fallback
  } catch {
    return fallback // JSON corrupto
  }
}
```

Llama a `readStorage` en un handler, en el inicializador de `useState(() => readStorage(...))`
o a nivel de módulo, nunca directamente en el cuerpo del render.
