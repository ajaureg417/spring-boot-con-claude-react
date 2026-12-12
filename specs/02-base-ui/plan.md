# Plan técnico: Spec 02

Cómo se implementa [`spec.md`](spec.md) respetando la [constitución](../constitution.md).
Rutas relativas a `src/`.

## 1. Archivos

| Pieza | Archivo | Contrato |
|---|---|---|
| Cliente HTTP | `lib/http.ts` | `http.get/post/put/patch/delete`, `HttpError { status, message, body }` |
| Página de Spring | `schemas/page.ts` | `pageSchema(item)` → `{ content, page }` |
| Errores de formulario | `lib/formErrors.ts` | `applyServerErrors(error, setError, fields)` → `true` si todos quedaron en un campo |
| Flash | `stores/useFlashStore.ts` | `{ messages, showFlash(type, text), dismissFlash(id) }` |
| Flash (vista) | `components/ui/FlashMessages.tsx`, `FlashMessage.tsx` | Un componente por mensaje, con su temporizador |
| Modal | `components/ui/ConfirmDialog.tsx` | `{ title, children, confirmLabel, isPending, error, onConfirm, onCancel }`; se monta solo cuando hay algo que confirmar |
| Sidebar | `components/layout/FilterSidebar.tsx`, `FilterDrawer.tsx`, `stores/useSidebarStore.ts` | `{ filters, activeCount, onClear, children }`; `children` es el contenido que queda a la derecha |
| Tabla | `components/ui/DataTable.tsx` | `{ columns, rows, getRowKey, sort, onSortChange, caption, isUpdating }`; una columna con `sortKey` se puede ordenar |
| Paginación | `components/ui/Pagination.tsx` | `{ page, onPageChange, onSizeChange }` con `PageInfo` |
| Otras | `components/ui/{Select,Badge,EmptyState,ErrorState,Skeleton}.tsx` | |

## 2. Dirección visual

**Tema:** un registro de personas. **Nombre:** «Padrón» (`APP_NAME` en `lib/config.ts` y `<title>` en `index.html`).

**Idea:** la navegación son las pestañas de un fichero. La activa tiene el color de la hoja
y se une con ella; las demás quedan en el header oscuro. Es el único gesto llamativo: el
resto es sobrio para que la tabla sea la protagonista.

```
┌ header (tinta) ─────────────────────────────┐
│ Padrón                              usuario │
│ ┌────────┐                                  │
├─┤ Inicio ├─ Clientes ── Usuarios ───────────┤
│ hoja (canvas), a todo el ancho              │
│ [filtros] │ tabla                           │
└ footer ─────────────────────────────────────┘
```

| Token | Valor | Uso |
|---|---|---|
| `ink` / `ink-soft` | `#16233A` / `#2A3A55` | Texto y header / pestaña al pasar el cursor |
| `muted` | `#526074` | Texto secundario |
| `canvas` / `surface` | `#F3F6F7` / `#FFFFFF` | Hoja / campos y tabla |
| `line` / `line-strong` | `#D5DDE1` / `#748390` | Divisiones / borde de campos |
| `petrol` / `-dark` / `-soft` | `#0F5C6E` / `#0B4755` / `#E1EEF1` | Acciones y foco |
| `danger` / `-dark` / `-soft` | `#B3261E` / `#8F1D16` / `#FBE9E7` | Solo eliminar y errores |
| `success` / `-soft` | `#1F7A4D` / `#E3F2EA` | Confirmaciones |

La paleta de Tailwind se desactiva (`--color-*: initial`): usar un color fuera de esta
tabla no genera estilos, así que se nota al instante.

**Tipografía:** Archivo, una sola familia. Su eje de ancho distingue títulos (expandidos)
de datos (ancho normal, cifras tabulares).

**Dependencia nueva:** `@fontsource-variable/archivo` (licencia OFL). Sirve la fuente desde
la propia aplicación, sin pedirla a un tercero en cada visita.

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
