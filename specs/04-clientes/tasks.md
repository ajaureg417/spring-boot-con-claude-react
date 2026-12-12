# Tareas: Spec 04 (Fase D)

Se ejecutan **una a una** con la skill `sdd-next-task`. Definición de "hecho" en la
[constitución](../constitution.md#5-calidad-definición-de-hecho). Rama `feature/clientes`.
Rutas relativas a `src/` salvo que se indique.

- [x] **D-01** Datos de clientes
  - Depende de: C-05
  - Cubre: RF-04-01, RNF-04-01, RNF-04-02
  - Archivos: `schemas/customer.ts`, `services/customerService.ts`, `hooks/useCustomers.ts`, `lib/{queryKeys,dates}.ts`
  - Hecho cuando: existen los cinco hooks (listar, ver, crear, editar, eliminar); la respuesta real pasa el esquema; `1990-05-20` se muestra como 20 de mayo en la zona horaria local
  - Verificación: `npm run build && npm run lint`; listado y detalle reales desde el navegador con sesión
  - Nota: `phone`, `address`, `city` y `birthDate` pueden llegar en `null`, porque la base lo admite aunque la API los exija al guardar. Las pantallas deben mostrar esos huecos.
  - Commit: "Agrega los datos de clientes"

- [x] **D-02** Filtros, orden y página en la URL
  - Depende de: D-01
  - Cubre: RF-04-05
  - Archivos: `hooks/{useCustomerFilters,useDebouncedValue,useDraft}.ts`, `schemas/{customer,page}.ts`, `components/ui/Pagination.tsx`
  - Hecho cuando: los valores inválidos se ignoran uno por uno; cambiar un filtro vuelve a la página 1; los valores por defecto no ensucian la URL
  - Verificación: `npm run build && npm run lint`; casos de URL válidos e inválidos
  - Nota: los campos de texto usan `filters` y la consulta usa `query`, que ya trae la espera de 300 ms. Un campo de texto llama a `setFilters` con `{ replace: true }`.
  - Commit: "Agrega los filtros de clientes en la URL"

- [x] **D-03** Listado con orden y paginación
  - Depende de: D-02
  - Cubre: RF-04-02
  - Archivos: `pages/CustomersPage.tsx`, `components/customers/CustomerTable.tsx`, `App.tsx`, `components/layout/Navbar.tsx`, `hooks/useCustomerFilters.ts`, `lib/{dates,http}.ts`
  - Hecho cuando: se cumplen CA-04-1 y CA-04-3
  - Verificación: `npm run build && npm run lint`; navegador con recarga, botón atrás y backend detenido
  - Nota: `http.ts` explica los 502, 503 y 504, que responde el proxy cuando el backend está detenido. El teléfono y la dirección se ven en el detalle, no en la tabla.
  - Commit: "Agrega el listado de clientes"

- [x] **D-04** Búsqueda y filtros en el sidebar
  - Depende de: D-03
  - Cubre: RF-04-03, RF-04-04, RF-04-06
  - Archivos: `components/customers/CustomerFilters.tsx`, `components/ui/{DateRangeField,DataTable}.tsx`, `pages/CustomersPage.tsx`, `hooks/useCustomers.ts`, `schemas/customer.ts`, `lib/dates.ts`
  - Hecho cuando: se cumple CA-04-2; el contador del sidebar coincide con los filtros activos
  - Verificación: `npm run build && npm run lint`; navegador con cada filtro, combinados y con rango invertido; 375 px
  - Nota: solo se filtra por fechas entre 1900 y 2099, porque al escribir 1990 el navegador avisa también de los años 1, 19 y 199.
  - Commit: "Agrega la búsqueda y los filtros de clientes"

- [x] **D-05** Detalle del cliente
  - Depende de: D-03
  - Cubre: RF-04-07
  - Archivos: `pages/CustomerDetailPage.tsx`, `components/customers/{CustomerDetails,CustomerStatusBadge,CustomerTable}.tsx`, `lib/{listReturn,routeParams}.ts`, `components/layout/Layout.tsx`, `App.tsx`
  - Hecho cuando: muestra todos los campos; un id inexistente o inválido se explica y ofrece volver al listado con sus filtros
  - Verificación: `npm run build && npm run lint`; navegador con id válido, inexistente e inválido
  - Nota: `Layout` incluye `ScrollRestoration`: una página nueva empieza arriba y «atrás» recupera la posición. Los filtros no mueven la página.
  - Commit: "Agrega el detalle del cliente"

- [x] **D-06** Crear y editar clientes
  - Depende de: D-05
  - Cubre: RF-04-08, RF-04-09, RF-04-11, RF-04-12
  - Archivos: `components/customers/CustomerForm.tsx`, `pages/{CustomerCreatePage,CustomerEditPage}.tsx`, `App.tsx`
  - Hecho cuando: se cumplen CA-04-4 y CA-04-6 para alta y edición
  - Verificación: `npm run build && npm run lint`; navegador con alta, edición, email repetido y error del backend, en la base local
  - Nota: piezas nuevas en `components/ui/`: `ButtonLink`, `TextLink`, `Checkbox` y `DetailState`. `lib/formErrors.ts` suma `isDuplicateError`. Al guardar se va al detalle del cliente. Los permisos de CA-04-6 se comprueban con un `USER` en la D-07.
  - Commit: "Agrega el alta y la edición de clientes"

- [x] **D-07** Eliminar clientes
  - Depende de: D-06
  - Cubre: RF-04-10, RF-04-11, RF-04-12
  - Archivos: `pages/{CustomersPage,CustomerDetailPage}.tsx`, `components/customers/CustomerTable.tsx`
  - Hecho cuando: se cumple CA-04-5
  - Verificación: `npm run build && npm run lint`; navegador con clientes de prueba creados para eso, incluido el último de una página y uno ya eliminado
  - Nota: `hooks/useConfirmDelete.ts` reúne el modal, los mensajes y el 404 para cualquier recurso; `RowActions` son los botones de cada fila.
  - Commit: "Agrega la eliminación de clientes con confirmación"

- [ ] **D-08** Documentar la fase D
  - Depende de: D-04, D-07
  - Cubre: RNF-04-03
  - Archivos: `README.md`, `CLAUDE.md`, `specs/04-clientes/spec.md` (estado), `specs/README.md`
  - Hecho cuando: `CLAUDE.md` describe el patrón de listado para reutilizarlo en usuarios
  - Verificación: `npm run build && npm run lint`; enlaces revisados
  - Commit: "Documenta la administración de clientes"
  - Al cerrar: preguntar al usuario si hace merge de `feature/clientes` a `main` y push
