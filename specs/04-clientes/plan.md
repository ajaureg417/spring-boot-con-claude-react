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

`schemas/customer.ts`, `services/customerService.ts`, `hooks/{useCustomers,useCustomerFilters,useDebouncedValue}.ts`,
`components/customers/{CustomerTable,CustomerFilters,CustomerForm}.tsx`, `lib/dates.ts`.

## 3. Decisiones

| Decisión | Motivo |
|---|---|
| La URL es la única fuente de los filtros | No hay estado duplicado ni effects que sincronicen. |
| El buscador escribe en la URL con `replace` y la consulta usa el valor con espera de 300 ms | El botón atrás no recorre cada letra y la API no recibe una petición por tecla. |
| Cada parámetro se valida por separado con `safeParse` | Uno inválido no borra los demás. |
| `placeholderData: keepPreviousData` | La tabla no parpadea al cambiar de página. |
| Claves `['customers', 'list', filtros]` y `['customers', 'detail', id]` | Invalidar `['customers']` refresca todo. Tras eliminar, se quita el detalle del cache. |
| `useDebouncedValue` de `patterns.md` | Ya está verificado. |
| 409 con título «Recurso duplicado» va al campo email | Es la única unicidad de clientes. |
| Las fechas `yyyy-MM-dd` no pasan por `new Date(texto)` | JavaScript las lee en UTC y en América mostraría el día anterior. |

## 4. Riesgos

- La validación de «anterior a hoy» usa la fecha del navegador y el backend la del servidor: cerca de medianoche decide el backend y su error se muestra en el campo.
