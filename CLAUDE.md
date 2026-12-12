# Proyecto React del curso (módulo 4)

**Padrón**: frontend React + TypeScript del curso SpringClaudeCode. Consume la API del
backend Spring Boot `../3-spring-api` (`http://localhost:8080`) a través del
proxy de Vite.

## Backend (3-spring-api)

La documentación del backend se importa aquí para tener a mano el contrato de
la API (endpoints, DTOs, paginación, filtros, errores `ProblemDetail`,
seguridad con JWT y CSRF):

- CLAUDE.md del backend: @../3-spring-api/CLAUDE.md
- README del backend: @../3-spring-api/README.md

Antes de crear un esquema Zod, un servicio o un formulario que use la API,
contrasta los campos, las rutas y los códigos de error con esa documentación.
Si el contrato no coincide con lo que necesita el frontend, avisa en vez de
adaptarlo en silencio: el cambio se hace en el backend.

## Desarrollo orientado a especificaciones (SDD)

Las funciones se especifican en `specs/` antes de escribirse y se implementan
**una tarea a la vez** con la skill **sdd-next-task** («siguiente tarea»):

- `specs/README.md`: fases, orden, avance y trazabilidad.
- `specs/constitution.md`: reglas que toda tarea respeta, definición de "hecho" y git.
- `specs/NN-nombre/`: `spec.md` (qué), `plan.md` (cómo) y `tasks.md` (tareas).

Un cambio de alcance se escribe primero en la spec. La spec de roles toca los dos
repos y está en `../3-spring-api/specs/13-roles/`.

## Skill obligatoria

Todo el trabajo de React sigue la skill **react-rules**
(`.claude/skills/react-rules/`): estructura del proyecto, librerías, Reglas de
React y patrones de cada capa. Antes de escribir código, consulta sus
referencias:

- `references/patterns.md` antes de crear un recurso o tocar esquemas, servicios, hooks, stores, formularios o rutas.
- `references/rules-of-react.md` antes de escribir o revisar un `useEffect`.

## Diseño visual: skill frontend-design

Para el diseño visual de una pantalla nueva, o cuando se rediseñe una existente,
usa también la skill **frontend-design**. Es global y está instalada en
`~/.claude/skills/frontend-design/`, fuera de este proyecto. Ella define la
dirección estética: tipografía, color, espaciado y jerarquía, para que la
interfaz no parezca una plantilla genérica.

Las dos skills se reparten así:

- **react-rules** manda en el código: estructura de carpetas, librerías, Reglas
  de React, HTML semántico y el layout header / nav / main / footer.
- **frontend-design** manda en el aspecto, siempre con Tailwind CSS. Respeta la
  estructura y las reglas de react-rules: no agregues archivos `.css` por
  componente ni librerías de UI sin pedirlo.

## Piezas de interfaz

Antes de crear un componente, usa el que ya existe (`src/components/`):

| Necesidad | Pieza |
|---|---|
| Avisar del resultado de una acción | `useFlashStore`: `showFlash('success' \| 'error', texto)`. `FlashMessages` ya está en el `Layout` |
| Confirmar (nunca `alert()` ni `confirm()`) | `ConfirmDialog`, montado solo cuando hay algo que confirmar: `{item && <ConfirmDialog … />}` |
| Filtros de un listado | `FilterSidebar`: filtros en `filters`, tabla en `children` |
| Listado | `DataTable` (una columna con `sortKey` se puede ordenar) y `Pagination` |
| Cargando, vacío, error | `Skeleton`, `EmptyState`, `ErrorState` |
| Detalle de un registro | `DetailList` con `Detail` |
| Detalle de un registro sin datos (carga, error, no existe) | `DetailState` |
| Eliminar un registro | `useConfirmDelete` (modal, flash y 404) y `RowActions` en la tabla |
| Enlaces y botones que navegan | `TextLink` y `ButtonLink`; `Button` solo para acciones en la misma página |
| Campos y etiquetas | `FormField` con `Input`, `Select`, `Checkbox` o `DateRangeField`; `Badge` para estados. `FormField` enlaza solo la ayuda y el error (`aria-describedby`) |
| Errores del backend en un formulario | `applyServerErrors` e `isDuplicateError` (email repetido) de `lib/formErrors.ts` |

- **Colores:** solo los de `@theme` en `src/index.css` (`ink`, `muted`, `petrol`, `danger`…). La paleta de Tailwind está desactivada: `bg-blue-500` no genera estilos.
- **Botones que se bloquean con el foco puesto:** `aria-disabled` y no `disabled`, que haría perder el foco. El `onClick` debe comprobar la condición.
- **Páginas:** `page.number` empieza en 0 en la API; `Pagination` y la URL empiezan en 1.

## Patrón de listado

Clientes es el modelo (`CustomersPage`); cópialo para un recurso nuevo:

1. **Esquema:** `xQuerySchema` describe la URL, con un `.catch()` por campo y los `pageParamSchema` y `pageSizeParamSchema` de `schemas/page.ts`.
2. **`useXFilters`:** dos líneas sobre `useListFilters`, que lee y escribe la URL. `filters` alimenta los campos y `query` la petición (espera 300 ms al escribir). Los campos de texto van en `textFilters` y se cambian con `{ replace: true }`.
3. **`useXs(query)`:** con `keepPreviousData`; la tabla se atenúa con `isPlaceholderData`.
4. **Página:** `FilterSidebar` con los filtros y `ListResults` con la tabla: resuelve cargando, error, vacío, página fuera de rango y paginación.
5. **Volver con los filtros:** los enlaces al detalle llevan `ListReturnState` y `readListSearch` lo lee.

- **Fechas:** siempre con `lib/dates.ts`. La API las envía sin zona horaria.
- **Tras un `PUT`** se vuelve a pedir el registro: la respuesta trae el `updatedAt` anterior.

## Usuarios

- **Protecciones** (uno mismo y último administrador): solo en `lib/userRules.ts`, a través de `useUserProtection()`. Repiten las del backend para explicarlas antes; si cambian allá, cambian aquí.
- **Contraseñas:** las mutaciones que las llevan usan `gcTime: 0`, para que no queden en memoria.

## Sesión y permisos

- **Usuario actual:** `useCurrentUser()` de `hooks/useAuth.ts`. La sesión es la query `['session']`: `null` es «sin sesión». No la copies a un store.
- **Permisos:** `can(user, 'CUSTOMERS_WRITE')` de `lib/permissions.ts`. Lee los `permissions` que envía el backend; nunca compares `user.role` en un componente. `ACCESS_MANAGE` (usuarios y roles) no existe en la API: equivale a ser `ADMIN`. Un permiso nuevo nace en el backend (enum `Permission`) y se copia en `permissionSchema` y `PERMISSION_RESOURCES`.
- **Roles:** son datos de la API, no un enum. Para elegir uno, `useRoleNames()` con `RoleOptions`.
- **Página nueva:** en `App.tsx`, dentro de `RequireAuth` y con `lazy`. Pon su `<PageTitle>` como primer elemento. Si pide un permiso, ponla como hija de `<RequirePermission permission="…" />`, y el mismo `permission` en su entrada de `NAV_ITEMS`.
- **Renovación:** la hace `lib/http.ts`, una sola a la vez entre peticiones y pestañas. No llames a `/api/auth/refresh` desde otro sitio ni uses `fetch` directo: el backend cierra todas las sesiones si recibe dos veces el mismo refresh token.
- **Un 401 no se maneja en cada pantalla:** `lib/queryClient.ts` pone la sesión en `null` y `RequireAuth` lleva al login.

## Stack

React ≥ 19.3.1 · TypeScript (strict) · Vite · Tailwind CSS 4 · React Router
(`createBrowserRouter`) · TanStack Query · Zustand · Zod 4 · React Hook Form ·
oxlint.

## Comandos

```bash
npm run dev     # http://localhost:5173 (el backend debe estar en :8080)
npm run build   # tsc -b + build de Vite
npm run lint    # oxlint: rules-of-hooks, exhaustive-deps
```

Un cambio está terminado solo cuando `npm run build` y `npm run lint` pasan sin
errores.

## Convenciones del proyecto

- Textos de la interfaz, mensajes de validación de Zod y errores, en español.
  Identificadores de código (componentes, hooks, variables, archivos), en inglés.
- Capas en `src/`: `pages/` orquesta, `components/` recibe props y emite
  callbacks, `hooks/` contiene los custom hooks, `stores/` Zustand, `schemas/`
  Zod y los tipos con `z.infer`, `services/` las llamadas a la API y `lib/` las
  utilidades puras.
- Datos del backend: siempre con `services/` + React Query, a través de `lib/http.ts`.
  Nunca con `fetch` en componentes ni en effects.
- Rutas de la API bajo `/api/...`. La autenticación usa JWT en cookies HttpOnly
  (`access_token` y `refresh_token`) que el frontend no lee: `lib/http.ts` las
  envía con `credentials: 'include'` y agrega el header CSRF `X-XSRF-TOKEN` con
  el valor de la cookie `XSRF-TOKEN`. No guardes tokens ni contraseñas en
  `localStorage`. En producción, Vercel reescribe `/api/*` al backend (mismo
  origen, sin CORS).
- Al modificar código existente que viola las reglas en la zona que tocas,
  corrígelo y menciónalo en el resumen. No reescribas archivos ajenos al pedido.

## La skill misma

`react-rules.skill` es el paquete de la skill para instalarla en otros
proyectos. Si cambias algo en `.claude/skills/react-rules/`, vuelve a
empaquetarla con el skill-creator (`python -m scripts.package_skill`).
