# Plan técnico: Spec 04

Cómo se implementa [`spec.md`](spec.md) respetando la [constitución](../constitution.md).
Rutas relativas a `src/`.

## 1. Contrato de la API

| Petición | Respuesta |
|---|---|
| `GET /api/customers` | 200 `{ content, page }`; 400 |
| `GET /api/customers/{id}` | 200; 404 |
| `POST /api/customers` | 201; 400 con `errors`; 409 |
| `PUT /api/customers/{id}` | 200; 400; 404; 409 |
| `DELETE /api/customers/{id}` | 204; 404 |

Parámetros: `search`, `active`, `city`, `birthFrom`, `birthTo`, `createdFrom`, `createdTo`
(`yyyy-MM-dd`, inclusivos), `page` (desde 0), `size` (máx. 100) y `sort` (`campo,asc|desc`).
Orden permitido: `id`, `name`, `lastName`, `email`, `city`, `birthDate`, `active`,
`createdAt`, `updatedAt`.

| Campo | Regla |
|---|---|
| `name`, `lastName`, `city` | obligatorio, máx. 80 |
| `email` | obligatorio, formato email, máx. 150 |
| `phone` | obligatorio, máx. 30 |
| `address` | obligatorio, máx. 200 |
| `birthDate` | obligatoria, anterior a hoy |
| `active` | opcional; `true` por defecto |
| `createdAt`, `updatedAt` | solo lectura, fecha y hora sin zona; `updatedAt` puede ser `null` |

## 2. Rutas y archivos

| Ruta | Página | Permiso |
|---|---|---|
| `/customers` | `CustomersPage` | leer |
| `/customers/new` | `CustomerCreatePage` | escribir |
| `/customers/:id` | `CustomerDetailPage` | leer |
| `/customers/:id/edit` | `CustomerEditPage` | escribir |

`schemas/customer.ts`, `services/customerService.ts`, `hooks/{useCustomers,useCustomerFilters,useDebouncedValue,useDraft}.ts`,
`components/customers/{CustomerTable,CustomerFilters,CustomerForm}.tsx`, `lib/dates.ts`.

## 3. Decisiones

| Decisión | Motivo |
|---|---|
| La URL es la única fuente de los filtros | No hay estado duplicado ni effects que sincronicen. |
| El buscador escribe en la URL con `replace` y la consulta usa el valor con espera de 300 ms | El botón atrás no recorre cada letra y la API no recibe una petición por tecla. |
| Cada parámetro se valida por separado con su propio `.catch()` de Zod | Uno inválido no borra los demás. |
| Los campos de texto escriben en un borrador (`useDraft`) además de en la URL | React Router aplica la URL un instante después de la tecla; sin el borrador, el cursor salta al final. |
| `placeholderData: keepPreviousData` | La tabla no parpadea al cambiar de página. |
| Claves `['customers', 'list', filtros]` y `['customers', 'detail', id]` | Invalidar `['customers']` refresca todo. Tras eliminar, el detalle se marca como vencido sin pedirlo otra vez: si está en pantalla, daría un 404. |
| `useDebouncedValue` de `patterns.md` | Ya está verificado. |
| 409 con título «Recurso duplicado» va al campo email | Es la única unicidad de clientes. |
| Las fechas se leen y se muestran en UTC (`lib/dates.ts`) | Llegan sin zona. JavaScript lee `yyyy-MM-dd` en UTC y, al mostrarlo en hora local, en América saldría el día anterior. |
| La página empieza en 1 en toda la aplicación y `customerService` resta 1 | Un solo lugar conoce la numeración de la API. |
| Tras editar, el detalle se vuelve a pedir | La respuesta del `PUT` trae el `updatedAt` anterior a la edición. |

## 4. Riesgos

- `createdAt` y `updatedAt` son la hora del servidor (`America/Santiago` en producción), no la de quien mira.
- La validación de «anterior a hoy» usa la fecha del navegador y el backend la del servidor: cerca de medianoche decide el backend y su error se muestra en el campo.
