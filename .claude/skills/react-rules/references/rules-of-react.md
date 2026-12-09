# Reglas de React: guía con ejemplos

Resumen práctico de las [Reglas de React](https://react.dev/reference/rules) y
de [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect),
adaptado al stack de la skill (React Query, Zustand, React Hook Form). Cada
sección dice qué hacer, por qué, y muestra el error típico (❌) junto a la
forma correcta (✅).

## Contenido

1. [Las tres reglas](#1-las-tres-reglas)
2. [Componentes y hooks puros](#2-componentes-y-hooks-puros)
3. [Inmutabilidad y tabla de copias](#3-inmutabilidad-y-tabla-de-copias)
4. [React llama a componentes y hooks](#4-react-llama-a-componentes-y-hooks)
5. [Reglas de los hooks](#5-reglas-de-los-hooks)
6. [¿Necesito un useEffect?](#6-necesito-un-useeffect)
7. [Antipatrones de useEffect](#7-antipatrones-de-useeffect)
8. [Cómo escribir un effect correcto](#8-cómo-escribir-un-effect-correcto)
9. [Rendimiento](#9-rendimiento)
10. [Checklist de revisión](#10-checklist-de-revisión)

## 1. Las tres reglas

1. **Los componentes y hooks deben ser puros**: idempotentes, sin side effects
   en el render y sin mutar valores que no crearon.
2. **React llama a los componentes y hooks**: tú los usas (JSX, llamadas a
   hooks en el nivel superior); React decide cuándo ejecutarlos.
3. **Reglas de los hooks**: solo en el nivel superior y solo desde
   componentes o custom hooks.

No son guías de estilo: si se rompen, aparecen bugs que dependen de cuántas
veces y en qué orden renderiza React. Las herramientas que las vigilan son
`<StrictMode>` (en desarrollo renderiza dos veces y monta/desmonta/monta los
effects para destapar impurezas) y el lint (`oxlint` con `rules-of-hooks`,
`exhaustive-deps` y `set-state-in-effect` en esta plantilla). Si el proyecto
usa React Compiler, el compilador también marca muchas de estas violaciones y
deja de optimizar el componente que las tiene.

## 2. Componentes y hooks puros

Por qué: React puede renderizar un componente varias veces, pausar un render
poco urgente y retomarlo, o descartarlo. Si el render tiene efectos
observables, esos efectos se repiten o quedan a medias. El ciclo es: **render**
(calcular el JSX) → **commit** (aplicar al DOM) → **effects**. Regla práctica:
el código escrito directamente en el cuerpo de la función corre en el render;
los event handlers y los effects no.

### 2.1 Idempotencia: mismas entradas, mismo resultado

Entradas de un componente: props, estado y contexto. De un hook: sus argumentos.

```tsx
// ❌ Cada render da un valor distinto
function Clock() {
  const time = new Date()
  return <p>{time.toLocaleTimeString()}</p>
}

// ✅ El valor cambiante vive en estado y lo actualiza un effect (sistema externo: un timer)
function useTime() {
  const [time, setTime] = useState(() => new Date()) // inicializador perezoso: corre una vez
  useEffect(() => {
    const id = window.setInterval(() => setTime(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [])
  return time
}
```

`new Date()`, `Math.random()`, `crypto.randomUUID()` no están prohibidos: están
prohibidos **en el render**. Úsalos en handlers, en effects, en el inicializador
de `useState(() => ...)` o a nivel de módulo (`const CURRENT_YEAR = new Date().getFullYear()`).

### 2.2 Side effects fuera del render

Side effect = cualquier efecto observable además de devolver JSX: peticiones,
`localStorage`, `document.title`, `navigate()`, `console.log` con estado
externo, timers, mutar variables globales.

```tsx
// ❌ Modifica el DOM durante el render
function ProductDetail({ product }: { product: Product }) {
  document.title = product.name
  return <h1>{product.name}</h1>
}

// ✅ Sincronizar con el DOM es un effect
function ProductDetail({ product }: { product: Product }) {
  useEffect(() => {
    document.title = product.name
  }, [product.name])
  return <h1>{product.name}</h1>
}
```

```tsx
// ❌ navigate en el render
function Guard({ user }: { user: User | null }) {
  const navigate = useNavigate()
  if (!user) navigate('/login')
  return <Outlet />
}

// ✅ Navegación declarativa
function Guard({ user }: { user: User | null }) {
  return user ? <Outlet /> : <Navigate to="/login" replace />
}
```

### 2.3 La mutación local está permitida

Lo que se crea dentro del render puede mutarse dentro del render, porque se
crea de nuevo cada vez.

```tsx
// ✅ items se crea en cada render
function FriendList({ friends }: { friends: Friend[] }) {
  const items: ReactNode[] = []
  for (const friend of friends) items.push(<Friend key={friend.id} friend={friend} />)
  return <section>{items}</section>
}

// ❌ El mismo array declarado fuera del componente se acumula entre renders
const items: ReactNode[] = []
function FriendList({ friends }: { friends: Friend[] }) {
  for (const friend of friends) items.push(<Friend key={friend.id} friend={friend} />)
  return <section>{items}</section>
}
```

## 3. Inmutabilidad y tabla de copias

Por qué: React detecta cambios comparando referencias. Si mutas el estado, la
referencia no cambia, React no re-renderiza y la UI queda desactualizada; si
mutas props o valores memoizados, otros componentes ven datos cambiados sin
enterarse. Props y estado son una **foto del render actual**.

### 3.1 Props y estado

```tsx
// ❌ Muta una prop
function ProductCard({ product }: Props) {
  product.name = product.name.toUpperCase()
  return <h2>{product.name}</h2>
}

// ✅ Deriva un valor nuevo
function ProductCard({ product }: Props) {
  const title = product.name.toUpperCase()
  return <h2>{title}</h2>
}
```

```tsx
// ❌ Muta el estado: React no se entera
function handleAdd(todo: Todo) {
  todos.push(todo)
  setTodos(todos)
}

// ✅ Nuevo array; forma updater porque depende del valor anterior
function handleAdd(todo: Todo) {
  setTodos((prev) => [...prev, todo])
}
```

Dentro de un handler el estado no cambia tras llamar al setter (es una foto):
si necesitas el valor siguiente, guárdalo en una variable
(`const next = count + 1; setCount(next); onChange(next)`).

### 3.2 Argumentos y valores devueltos por hooks

Un hook puede memoizar usando sus argumentos como dependencias; si los mutas,
la memoización queda incorrecta. Lo mismo con lo que devuelve un hook (puede
ser la misma referencia memoizada en el cache de React Query o en el store).

```tsx
// ❌ Muta el argumento
function useIconStyle(icon: Icon) {
  const theme = useContext(ThemeContext)
  if (icon.enabled) icon.className = computeStyle(icon, theme)
  return icon
}

// ✅ Copia
function useIconStyle(icon: Icon) {
  const theme = useContext(ThemeContext)
  return icon.enabled ? { ...icon, className: computeStyle(icon, theme) } : icon
}
```

```tsx
// ❌ Ordena en el sitio los datos del cache de React Query
const { data: products = [] } = useProducts()
products.sort((a, b) => a.price - b.price)

// ✅ toSorted devuelve una copia
const sorted = products.toSorted((a, b) => a.price - b.price)
```

### 3.3 Valores ya pasados a JSX

React puede evaluar el JSX antes de terminar el render: no cambies un objeto
después de usarlo en JSX.

```tsx
// ❌
const styles = { color: 'red', size: 'large' }
const header = <Header styles={styles} />
styles.size = 'small'
const footer = <Footer styles={styles} />

// ✅
const headerStyles = { color: 'red', size: 'large' }
const footerStyles = { ...headerStyles, size: 'small' }
```

### 3.4 Tabla de copias inmutables

| Quiero... | ❌ Muta | ✅ Copia |
|---|---|---|
| Agregar al final | `arr.push(x)` | `[...arr, x]` |
| Agregar al inicio | `arr.unshift(x)` | `[x, ...arr]` |
| Insertar en posición `i` | `arr.splice(i, 0, x)` | `arr.toSpliced(i, 0, x)` o `[...arr.slice(0, i), x, ...arr.slice(i)]` |
| Quitar por id | `arr.splice(idx, 1)` | `arr.filter((item) => item.id !== id)` |
| Reemplazar un elemento | `arr[i] = x` | `arr.with(i, x)` o `arr.map((item) => item.id === id ? x : item)` |
| Actualizar un campo de un elemento | `arr[i].done = true` | `arr.map((item) => item.id === id ? { ...item, done: true } : item)` |
| Ordenar | `arr.sort(fn)` | `arr.toSorted(fn)` |
| Invertir | `arr.reverse()` | `arr.toReversed()` |
| Cambiar un campo de un objeto | `obj.name = x` | `{ ...obj, name: x }` |
| Cambiar un campo anidado | `obj.address.city = x` | `{ ...obj, address: { ...obj.address, city: x } }` |
| Quitar un campo | `delete obj.key` | `const { key, ...rest } = obj` → `rest` |
| Agregar a un `Set` | `set.add(x)` | `new Set(set).add(x)` |
| Cambiar un `Map` | `map.set(k, v)` | `new Map(map).set(k, v)` |

`toSorted`, `toReversed`, `toSpliced` y `with` son ES2023 (incluidos en el
`lib` del `tsconfig` de Vite). El spread copia **un nivel**: en objetos
anidados, copia cada nivel que cambies.

## 4. React llama a componentes y hooks

### 4.1 Nunca llames a un componente como función

```tsx
// ❌ Article() se ejecuta como una función más: su estado se mezcla con el del padre
return <Layout>{Article()}</Layout>

// ✅ React lo ve en el árbol, le da su propio estado y lo reconcilia
return <Layout><Article /></Layout>
```

Por qué: el estado de los hooks se asocia a la **posición del componente en el
árbol**; la reconciliación compara tipos de componente; y llamarlo dentro de un
`if` o bucle rompería las reglas de los hooks sin que se note.

Relacionado: no declares componentes dentro de otros componentes. Cada render
crea una función nueva, React la ve como un tipo distinto y desmonta y vuelve
a montar ese subárbol, perdiendo su estado y el foco de los inputs.

```tsx
// ❌
function ProductsPage() {
  function Row({ product }: { product: Product }) { return <li>{product.name}</li> }
  ...
}

// ✅ A nivel de módulo (o en su propio archivo)
function ProductRow({ product }: { product: Product }) { return <li>{product.name}</li> }
```

### 4.2 No pases hooks como valores

Los hooks se llaman, no se pasan. Así React (y el compilador) puede razonar
sobre ellos de forma estática.

```tsx
// ❌ Hook de orden superior creado en el render
function ChatInput() {
  const useDataWithLogging = withLogging(useData)
  const data = useDataWithLogging()
}

// ✅ Un custom hook estático con la lógica dentro
function useDataWithLogging() {
  const data = useData()
  useLogOnChange(data)
  return data
}
```

```tsx
// ❌ Hook inyectado por props
<Button useData={useDataWithLogging} />

// ✅ El componente llama directamente al hook; si hay condiciones, van dentro del hook
function Button() {
  const data = useDataWithLogging()
}
```

## 5. Reglas de los hooks

Por qué: React identifica cada `useState`, `useEffect`, etc. por **el orden en
que se llaman** en cada render. Si un render se salta uno, todos los
siguientes reciben el estado equivocado.

### 5.1 Solo en el nivel superior

Nunca dentro de: `if`, operador ternario, `&&`, bucles, después de un `return`
anticipado, funciones anidadas, event handlers, el callback de `useMemo`,
`useReducer` o `useEffect`, bloques `try/catch/finally`, ni componentes de clase.

```tsx
// ❌ Hook condicional
function ProductDetail({ id }: { id?: number }) {
  if (!id) return <p>Selecciona un producto</p>
  const { data } = useProduct(id) // se salta cuando no hay id
}

// ✅ Hooks arriba; la condición va en las opciones (skipToken / enabled) y en el JSX
function ProductDetail({ id }: { id?: number }) {
  const { data } = useProduct(id) // useQuery con skipToken si id es undefined
  if (!id) return <p>Selecciona un producto</p>
  ...
}
```

```tsx
// ❌ Hook dentro de un handler
function handleClick() {
  const theme = useContext(ThemeContext)
}

// ✅ Léelo en el nivel superior y úsalo en el handler
const theme = useContext(ThemeContext)
function handleClick() {
  console.log(theme)
}
```

```tsx
// ❌ Condición fuera del effect
if (isOpen) {
  useEffect(() => { ... }, [])
}

// ✅ Condición dentro del effect
useEffect(() => {
  if (!isOpen) return
  ...
}, [isOpen])
```

(Excepción en React 19: `use(promise)` / `use(context)` sí puede llamarse
dentro de condiciones, pero no dentro de `try/catch`. En este stack los datos
se piden con React Query, así que rara vez lo necesitas.)

### 5.2 Solo desde componentes o custom hooks

```ts
// ❌ Función normal que llama a un hook
function setOnlineStatus() {
  const isOnline = useOnlineStatus()
}

// ✅ Es un custom hook: su nombre empieza por use y lo llama un componente u otro hook
function useStatusLabel() {
  const isOnline = useOnlineStatus()
  return isOnline ? 'En línea' : 'Sin conexión'
}
```

Si una función no llama a ningún hook, no la llames `useAlgo`: es una función
normal y va en `lib/`.

## 6. ¿Necesito un useEffect?

Los effects son una **vía de escape** para sincronizar React con algo externo.
Si no hay sistema externo de por medio, casi seguro no hace falta. Pregunta
clave: **¿por qué se ejecuta este código?**

| Situación | Solución |
|---|---|
| Valor calculable desde props/estado | variable en el render (`useMemo` si es costoso) |
| Respuesta a algo que hizo el usuario (click, submit, escribir) | event handler |
| Datos del backend | React Query (`useQuery`), no un effect |
| Enviar datos al backend | `useMutation` llamada desde el handler |
| Reiniciar todo el estado al cambiar una prop | `key` en el padre |
| Ajustar parte del estado al cambiar una prop | derivarlo (guardar el id, no el objeto) |
| Avisar al padre de un cambio | llamar el callback en el handler |
| Suscribirse a una API del navegador o store externo | `useSyncExternalStore` |
| Inicializar algo una sola vez al cargar la app | código a nivel de módulo o en `main.tsx` |
| Valores iniciales de un formulario de edición | montar el form con `key={id}` y `defaultValues` |
| Sincronizar con DOM, timers, WebSocket, librería no React | ✅ `useEffect` con limpieza |
| Algo que debe pasar **porque el componente se mostró** (analytics de vista) | ✅ `useEffect` |

## 7. Antipatrones de useEffect

### 7.1 Estado derivado

```tsx
// ❌ Estado redundante + render extra con un valor desactualizado
const [firstName, setFirstName] = useState('')
const [lastName, setLastName] = useState('')
const [fullName, setFullName] = useState('')
useEffect(() => {
  setFullName(`${firstName} ${lastName}`)
}, [firstName, lastName])

// ✅ Se calcula en el render
const fullName = `${firstName} ${lastName}`
```

Lo mismo para totales de un carrito, contadores, listas filtradas, flags como
`isValid` o `isEmpty`: si sale de otros datos, no es estado.

### 7.2 Cálculos costosos

```tsx
// ❌
const [visibleTodos, setVisibleTodos] = useState<Todo[]>([])
useEffect(() => {
  setVisibleTodos(getFilteredTodos(todos, filter))
}, [todos, filter])

// ✅ Si es barato, cálculo directo
const visibleTodos = getFilteredTodos(todos, filter)

// ✅ Si es costoso (miles de elementos, transformaciones pesadas), useMemo
const visibleTodos = useMemo(() => getFilteredTodos(todos, filter), [todos, filter])
```

La función de `useMemo` corre en el render: debe ser pura. `useMemo` no acelera
el primer render, solo evita repetir el cálculo. Para saber si es costoso,
mide con `console.time` en un build de producción.

### 7.3 Reiniciar todo el estado cuando cambia una prop

```tsx
// ❌ Primero renderiza con el comentario viejo y luego lo borra
function ProfilePage({ userId }: { userId: number }) {
  const [comment, setComment] = useState('')
  useEffect(() => {
    setComment('')
  }, [userId])
}

// ✅ key distinta = componente distinto: React reinicia su estado y el de sus hijos
function ProfilePage({ userId }: { userId: number }) {
  return <Profile key={userId} userId={userId} />
}
function Profile({ userId }: { userId: number }) {
  const [comment, setComment] = useState('') // se reinicia solo al cambiar userId
}
```

Caso típico del stack: el formulario de edición (`<ProductForm key={product.id} defaultValues={...} />`)
en lugar de `useEffect(() => reset(product), [product])`.

### 7.4 Ajustar parte del estado cuando cambia una prop

```tsx
// ❌
const [selection, setSelection] = useState<Item | null>(null)
useEffect(() => {
  setSelection(null)
}, [items])

// ✅ Mejor: guardar el id y derivar el objeto. Si el elemento desaparece, la selección se anula sola
const [selectedId, setSelectedId] = useState<number | null>(null)
const selection = items.find((item) => item.id === selectedId) ?? null
```

Si de verdad hay que ajustar estado al cambiar una prop y no se puede derivar,
la doc admite guardar la prop anterior en estado y actualizar **durante el
render** (`if (items !== prevItems) { setPrevItems(items); setSelection(null) }`),
pero es la última opción: primero intenta derivar o usar `key`.

### 7.5 Lógica compartida entre handlers

```tsx
// ❌ Se dispara también al recargar la página si el producto ya estaba en el carrito
useEffect(() => {
  if (product.isInCart) showNotification(`Agregaste ${product.name}`)
}, [product])

// ✅ Lo causa una acción del usuario: función compartida llamada desde los handlers
function buyProduct() {
  addToCart(product)
  showNotification(`Agregaste ${product.name}`)
}
function handleBuyClick() { buyProduct() }
function handleCheckoutClick() { buyProduct(); navigate('/checkout') }
```

### 7.6 Enviar datos (POST) por un evento

```tsx
// ❌ Estado intermedio + effect que observa
const [jsonToSubmit, setJsonToSubmit] = useState<FormValues | null>(null)
useEffect(() => {
  if (jsonToSubmit) post('/api/register', jsonToSubmit)
}, [jsonToSubmit])

// ✅ El envío lo causa el submit: va en el handler (con React Query, mutate)
const register = useRegister()
function onSubmit(values: FormValues) {
  register.mutate(values, { onSuccess: () => navigate('/welcome') })
}
```

En cambio, registrar una visita (analytics) **porque se mostró la página** sí
es un effect.

### 7.7 Cadenas de effects

```tsx
// ❌ Cada effect cambia estado que dispara el siguiente: un render por eslabón y lógica frágil
useEffect(() => { if (card?.gold) setGoldCardCount((c) => c + 1) }, [card])
useEffect(() => { if (goldCardCount > 3) { setRound((r) => r + 1); setGoldCardCount(0) } }, [goldCardCount])
useEffect(() => { if (round > 5) setIsGameOver(true) }, [round])

// ✅ Lo derivable se deriva; el resto se calcula todo junto en el handler
const isGameOver = round > 5

function handlePlaceCard(nextCard: Card) {
  if (isGameOver) throw new Error('El juego terminó')
  setCard(nextCard)
  if (nextCard.gold) {
    if (goldCardCount < 3) {
      setGoldCardCount(goldCardCount + 1)
    } else {
      setGoldCardCount(0)
      const nextRound = round + 1
      setRound(nextRound)
      if (nextRound > 5) showToast('¡Buen juego!')
    }
  }
}
```

Excepción válida: selects encadenados donde cada nivel pide opciones al
servidor según el anterior. Con React Query no es una cadena de effects: es una
query que depende de otra (`skipToken` / `enabled` hasta que haya valor).

### 7.8 Inicializar la app una sola vez

```tsx
// ❌ En desarrollo StrictMode lo ejecuta dos veces
function App() {
  useEffect(() => {
    loadDataFromLocalStorage()
    checkAuthToken()
  }, [])
}

// ✅ Código a nivel de módulo en el punto de entrada (main.tsx): corre una vez al importar
if (typeof window !== 'undefined') {
  checkAuthToken()
  loadDataFromLocalStorage()
}
```

Usa esto solo en el módulo raíz: el código de nivel superior corre al
importar el archivo, aunque el componente nunca se renderice.

### 7.9 Avisar al padre de un cambio

```tsx
// ❌ El padre se entera un render tarde
function Toggle({ onChange }: { onChange: (isOn: boolean) => void }) {
  const [isOn, setIsOn] = useState(false)
  useEffect(() => {
    onChange(isOn)
  }, [isOn, onChange])
  return <button onClick={() => setIsOn(!isOn)}>Alternar</button>
}

// ✅ Ambos cambios en el mismo evento: React los agrupa en un solo render
function Toggle({ onChange }: { onChange: (isOn: boolean) => void }) {
  const [isOn, setIsOn] = useState(false)
  function handleClick() {
    const next = !isOn
    setIsOn(next)
    onChange(next)
  }
  return <button type="button" onClick={handleClick}>Alternar</button>
}

// ✅ También bien: componente controlado, el estado vive en el padre
function Toggle({ isOn, onChange }: { isOn: boolean; onChange: (isOn: boolean) => void }) {
  return <button type="button" onClick={() => onChange(!isOn)}>Alternar</button>
}
```

### 7.10 Pasar datos al padre

```tsx
// ❌ El hijo trae datos y se los "sube" al padre con un effect
function Child({ onFetched }: { onFetched: (data: Product[]) => void }) {
  const { data } = useProducts()
  useEffect(() => {
    if (data) onFetched(data)
  }, [data, onFetched])
}

// ✅ Los datos bajan: el padre los trae (o ambos usan el mismo hook: React Query comparte el cache)
function Parent() {
  const { data } = useProducts()
  return <Child products={data ?? []} />
}
```

### 7.11 Suscribirse a un store externo

```tsx
// ❌ useState + useEffect con listeners
function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(true)
  useEffect(() => {
    const update = () => setIsOnline(navigator.onLine)
    update()
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])
  return isOnline
}

// ✅ useSyncExternalStore; subscribe fuera del hook para que sea siempre la misma función
function subscribe(callback: () => void) {
  window.addEventListener('online', callback)
  window.addEventListener('offline', callback)
  return () => {
    window.removeEventListener('online', callback)
    window.removeEventListener('offline', callback)
  }
}
function useOnlineStatus() {
  return useSyncExternalStore(subscribe, () => navigator.onLine, () => true)
}
```

Para estado global propio del cliente, Zustand ya hace esto por dentro: lee con
selectores, sin effects.

### 7.12 Pedir datos

```tsx
// ❌ fetch en un effect: sin cache, sin reintentos, con race conditions
// (si "hell" responde después de "hello", se muestran resultados equivocados)
useEffect(() => {
  fetchResults(query, page).then((json) => setResults(json))
}, [query, page])

// ✅ En este stack: React Query. La clave incluye los parámetros; cancela y
// descarta respuestas obsoletas por sí solo
function useSearchResults(query: string, page: number) {
  return useQuery({
    queryKey: ['search', query, page],
    queryFn: ({ signal }) => searchService(query, page, signal),
  })
}
```

Si alguna vez hace falta un effect que pida algo que no es del backend (un
SDK, una librería), protege contra respuestas obsoletas con una bandera de
limpieza:

```tsx
useEffect(() => {
  let ignore = false
  sdk.load(id).then((result) => {
    if (!ignore) setResult(result)
  })
  return () => {
    ignore = true
  }
}, [id])
```

## 8. Cómo escribir un effect correcto

Cuando sí hay un sistema externo:

1. **Una sincronización por effect.** Dos cosas independientes = dos effects.
2. **Limpieza simétrica**: lo que el effect abre, la función de limpieza lo
   cierra (listener ↔ remove, `setInterval` ↔ `clearInterval`, conexión ↔
   desconexión, `AbortController` ↔ `abort()`).
3. **Dependencias completas**: todo valor reactivo (props, estado, valores
   derivados de ellos) que usa el effect va en el array. No silencies
   `exhaustive-deps`; si una dependencia cambia demasiado, cambia el código:
   - Un objeto o función creado en el render → créalo **dentro** del effect, o
     muévelo fuera del componente si no depende de props/estado.
   - Un `setX(x + 1)` que obliga a depender de `x` → forma updater `setX((prev) => prev + 1)`.
4. **Resistente a StrictMode**: en desarrollo se monta, se limpia y se vuelve a
   montar. Si eso produce un bug (doble conexión, doble POST), falta limpieza o
   el código no debería estar en un effect.
5. **Sin `setState` síncrono en el cuerpo del effect** (el lint lo avisa con
   `set-state-in-effect`): casi siempre es estado derivado. Actualizar estado
   desde un callback asíncrono del sistema externo (un timer, un mensaje de
   WebSocket) sí es normal.

```tsx
// ✅ Conexión a un WebSocket: sistema externo, limpieza y dependencias completas
useEffect(() => {
  const socket = new WebSocket(`${WS_URL}/rooms/${roomId}`)
  socket.addEventListener('message', (event) => {
    setMessages((prev) => [...prev, JSON.parse(event.data)])
  })
  return () => socket.close()
}, [roomId])
```

```tsx
// ✅ Cerrar un modal con Escape
useEffect(() => {
  if (!isOpen) return
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape') onClose()
  }
  window.addEventListener('keydown', handleKeyDown)
  return () => window.removeEventListener('keydown', handleKeyDown)
}, [isOpen, onClose])
```

## 9. Rendimiento

- **Primero, no hacer trabajo de más**: estado en el lugar correcto, sin
  effects innecesarios, selectores de Zustand finos. Eso evita más renders que
  cualquier memoización.
- `useMemo`: solo para cálculos costosos o para mantener la referencia de un
  valor que es dependencia de otro hook o prop de un componente memoizado.
- `useCallback`: para funciones que son dependencia de un effect o se pasan a
  un componente envuelto en `memo`. No en cada handler.
- `memo(Componente)`: solo si medido con React DevTools Profiler se ve que
  re-renderiza mucho con las mismas props.
- `key` estables con el id del dato. Con el índice, al insertar, borrar o
  reordenar, React asocia estado e inputs al elemento equivocado.
- Si el proyecto activa **React Compiler**, el compilador memoiza
  automáticamente componentes y valores: no agregues `useMemo`/`useCallback`/`memo`
  manuales nuevos y mantén el código puro (si un componente rompe las reglas,
  el compilador lo salta).

## 10. Checklist de revisión

Antes de dar por bueno un componente o hook:

- [ ] El render no tiene `fetch`, `localStorage`, `navigate()`, `document.*`,
      `new Date()`, `Math.random()` ni mutaciones de valores externos.
- [ ] No se mutan props, estado, argumentos/valores de hooks ni datos del cache;
      los cambios usan copias y forma updater cuando dependen del valor anterior.
- [ ] Todos los hooks están en el nivel superior, antes de cualquier `return`,
      fuera de `if`, bucles, handlers y `try/catch`.
- [ ] Ningún componente se llama como función ni se declara dentro de otro;
      ningún hook se pasa como valor.
- [ ] Cada `useEffect` sincroniza con un sistema externo, tiene limpieza y
      dependencias completas; no hay effects para estado derivado, eventos del
      usuario, avisar al padre ni pedir datos al backend.
- [ ] Los datos del backend vienen de React Query; el estado global del cliente,
      de Zustand con selectores; los formularios, de React Hook Form + Zod.
- [ ] Las listas usan `key` con el id del dato.
- [ ] `npm run build` y `npm run lint` pasan sin errores.
