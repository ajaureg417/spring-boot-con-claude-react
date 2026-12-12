# Tareas: Spec 02 (Fase B)

Se ejecutan **una a una** con la skill `sdd-next-task`. Definición de "hecho" en la
[constitución](../constitution.md#5-calidad-definición-de-hecho). Rama `feature/base-ui`.
Rutas relativas a `src/` salvo que se indique.

- [x] **B-01** Generar el proyecto y conectarlo a la API
  - Depende de: —
  - Cubre: RF-02-01
  - Archivos: proyecto base, `lib/http.ts`, `schemas/page.ts`, `lib/formErrors.ts`, `.claude/launch.json`, plantilla de `react-rules` y `react-rules.skill`
  - Hecho cuando: `/api/auth/csrf` responde 200 por el proxy; un 401 real llega como `HttpError` con el mensaje del backend
  - Verificación: `npm run build && npm run lint`; llamada desde el navegador con el backend arriba
  - Nota: la plantilla de la skill no leía `application/problem+json`; se corrigió también ahí
  - Commit: "Genera el proyecto React y lo conecta a la API"

- [x] **B-02** Identidad visual y layout
  - Depende de: B-01
  - Cubre: RF-02-02, RF-02-03
  - Archivos: `index.css`, `lib/config.ts`, `index.html`, `components/layout/{Layout,Header,Navbar,Footer}.tsx`, `components/ui/{Button,Input,FormField}.tsx`, `pages/{HomePage,NotFoundPage}.tsx`
  - Hecho cuando: los colores y la tipografía salen de `@theme`; se cumple CA-02-2; el nombre de la aplicación sale de `APP_NAME` y del título de `index.html`
  - Verificación: `npm run build && npm run lint`; capturas en escritorio y 375 px para revisar
  - Nota: «Padrón» es el nombre confirmado por el usuario. Se agregó la dependencia `@fontsource-variable/archivo`.
  - Commit: "Define la identidad visual y el layout"

- [x] **B-03** Mensajes flash
  - Depende de: B-02
  - Cubre: RF-02-04, RF-02-05, RNF-02-01
  - Archivos: `stores/useFlashStore.ts`, `components/ui/{FlashMessages,FlashMessage}.tsx`, `components/layout/Layout.tsx`, `index.css`
  - Hecho cuando: se cumple CA-02-3 completo
  - Verificación: `npm run build && npm run lint`; navegador: medir la duración, pausa, X, varios a la vez y navegación
  - Nota: los errores se muestran encima de los éxitos, porque cada tipo tiene su propia región para lectores de pantalla. Se emiten con `showFlash(tipo, texto)`.
  - Commit: "Agrega los mensajes flash"

- [x] **B-04** Modal de confirmación
  - Depende de: B-02
  - Cubre: RF-02-06, RNF-02-02
  - Archivos: `components/ui/{ConfirmDialog,Button}.tsx`
  - Hecho cuando: se cumple CA-02-4 completo
  - Verificación: `npm run build && npm run lint`; navegador solo con teclado, acción lenta y acción fallida
  - Nota: durante la espera los botones usan `aria-disabled`, no `disabled`, para no perder el foco. Si la acción quita de la página el botón que abrió el modal (la fila eliminada), la pantalla decide adónde va el foco (D-07).
  - Commit: "Agrega el modal de confirmación"

- [x] **B-05** Sidebar de filtros colapsable
  - Depende de: B-02
  - Cubre: RF-02-07, RNF-02-02
  - Archivos: `components/layout/{FilterSidebar,FilterDrawer}.tsx`, `stores/useSidebarStore.ts`, `hooks/useIsDesktop.ts`
  - Hecho cuando: se cumple CA-02-5 completo
  - Verificación: `npm run build && npm run lint`; navegador en escritorio y 375 px, recarga incluida
  - Nota: `FilterSidebar` envuelve el contenido: recibe los filtros en `filters` y la tabla en `children`, para que el botón y el ancho de la tabla se resuelvan en un solo lugar. El panel de móvil se usa por debajo de 768 px.
  - Commit: "Agrega el sidebar de filtros colapsable"

- [x] **B-06** Tabla, paginación y estados
  - Depende de: B-02
  - Cubre: RF-02-08, RNF-02-02
  - Archivos: `components/ui/{DataTable,Pagination,Select,Badge,EmptyState,ErrorState,Skeleton}.tsx`
  - Hecho cuando: se cumple CA-02-6 con datos de ejemplo temporales que no quedan en el commit
  - Verificación: `npm run build && npm run lint`; navegador con 0, 1 y 20 registros
  - Nota: se agregó `ErrorState`, porque un error se anuncia distinto y ofrece reintentar. «Anterior» y «Siguiente» usan `aria-disabled` para no perder el foco al llegar al límite.
  - Commit: "Agrega la tabla, la paginación y sus estados"

- [ ] **B-07** Documentar la fase B
  - Depende de: B-03, B-04, B-05, B-06
  - Cubre: RNF-02-03
  - Archivos: `README.md`, `CLAUDE.md`, `specs/02-base-ui/spec.md` (estado), `specs/README.md`
  - Hecho cuando: el README ya no dice que la aplicación no está generada; `CLAUDE.md` indica qué pieza usar para flash, modal, filtros y tablas
  - Verificación: `npm run build && npm run lint`; enlaces revisados
  - Commit: "Documenta la base del frontend"
  - Al cerrar: preguntar al usuario si hace merge de `feature/base-ui` a `main` y push
