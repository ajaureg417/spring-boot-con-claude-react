# Plan técnico: Spec 02

Cómo se implementa [`spec.md`](spec.md) respetando la [constitución](../constitution.md).
Rutas relativas a `src/`.

## 1. Archivos

| Pieza | Archivo | Contrato |
|---|---|---|
| Cliente HTTP | `lib/http.ts` | `http.get/post/put/patch/delete`, `HttpError { status, message, body }` |
| Página de Spring | `schemas/page.ts` | `pageSchema(item)` → `{ content, page }` |
| Errores de formulario | `lib/formErrors.ts` | `applyServerErrors(error, setError, fields)` → `true` si todos quedaron en un campo |
| Flash | `stores/useFlashStore.ts` | `{ messages, show(type, text), dismiss(id) }` |
| Flash (vista) | `components/ui/FlashMessages.tsx`, `FlashMessage.tsx` | Un componente por mensaje, con su temporizador |
| Modal | `components/ui/ConfirmDialog.tsx` | `{ title, children, confirmLabel, isPending, error, onConfirm, onCancel }`; se monta solo cuando hay algo que confirmar |
| Sidebar | `components/layout/FilterSidebar.tsx`, `stores/useSidebarStore.ts` | `{ activeCount, onClear, children }` |
| Tabla | `components/ui/DataTable.tsx` | `{ columns, rows, getRowKey, sort, onSortChange, caption }` |
| Paginación | `components/ui/Pagination.tsx` | `{ page, onPageChange, onSizeChange }` con `PageInfo` |
| Otras | `components/ui/{Select,Badge,EmptyState,Skeleton}.tsx` | |

## 2. Dirección visual

Herramienta de trabajo tranquila y densa: la tabla es la protagonista. Punto de partida,
que B-02 revisa con la skill `frontend-design` y con capturas:

| Token | Valor | Uso |
|---|---|---|
| `ink` | `#16233A` | Texto y header |
| `petrol` | `#0F5C6E` | Acciones y foco |
| `canvas` | `#F3F6F7` | Fondo |
| `line` | `#D5DDE1` | Divisiones |
| `danger` | `#B3261E` | Solo eliminar y errores |
| `success` | `#1F7A4D` | Confirmaciones |

## 3. Decisiones

| Decisión | Motivo |
|---|---|
| Flash en un store de Zustand y vista en el `Layout` | Lo emiten páginas distintas y debe sobrevivir a la navegación. |
| El temporizador es un effect con limpieza dentro de cada `FlashMessage` | Es un sistema externo. Al pausar se limpia; al reanudar vuelve a contar 5 segundos. |
| El id del mensaje se crea en la acción del store | Generarlo en el render sería impuro. |
| `<dialog>` nativo con `showModal()` | El navegador ya resuelve foco atrapado, Escape y fondo inerte, sin dependencias. |
| El modal no sabe qué elimina | Sirve para clientes, usuarios y roles. |
| Solo se guarda `isOpen` del sidebar en `localStorage` | Es una preferencia, no un dato sensible. En móvil se ignora y empieza cerrado. |
| `page` empieza en 0 en la API y en 1 en pantalla | La conversión se hace en un solo lugar: la URL y `Pagination` usan base 1; el servicio resta 1. |

## 4. Riesgos

- **Tabla ancha en móvil:** desplazamiento dentro de su contenedor, con la primera columna visible.
- **StrictMode** monta dos veces en desarrollo: la limpieza del temporizador y de `showModal()` debe soportarlo.
