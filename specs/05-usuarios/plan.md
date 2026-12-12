# Plan técnico: Spec 05

Cómo se implementa [`spec.md`](spec.md) respetando la [constitución](../constitution.md).
Rutas relativas a `src/`. El listado repite el patrón de la [spec 04](../04-clientes/plan.md).

## 1. Contrato de la API

`/api/users`, solo `ADMIN`: `GET` (paginado), `GET /{id}`, `POST`, `PUT /{id}`, `DELETE /{id}`.
Parámetros: `search` (email), `role`, `enabled`, `page`, `size`, `sort`. Orden permitido:
`id`, `email`, `role`, `enabled`, `createdAt`; por defecto `email`.

| Campo | Regla |
|---|---|
| `email` | obligatorio, formato email, único, máx. 150 |
| `password` | 8 a 72; obligatoria al crear; al editar se omite si no cambia; nunca vuelve en la respuesta |
| `role` | obligatorio: `USER` o `ADMIN` hasta la spec 13 |
| `enabled` | opcional; `true` por defecto |

409 de negocio (título «Operación no permitida»): uno mismo o último administrador.
409 «Recurso duplicado»: email repetido.

## 2. Rutas y archivos

`/users`, `/users/new`, `/users/:id`, `/users/:id/edit`, todas con `RequirePermission`.

`schemas/user.ts`, `services/userService.ts`, `hooks/{useUsers,useUserFilters}.ts`,
`components/users/{UserTable,UserFilters,UserForm}.tsx`, `lib/userRules.ts`, `pages/User*Page.tsx`.

## 3. Decisiones

| Decisión | Motivo |
|---|---|
| `lib/userRules.ts` con una función pura que devuelve qué está bloqueado y por qué | La usan la tabla, el detalle y el formulario; una sola versión de la regla. |
| El último administrador se detecta con `GET /api/users?role=ADMIN&enabled=true&size=1` | `totalElements` da la cantidad sin importar los filtros de la pantalla. |
| Mientras ese dato carga o si falla, las acciones sobre administradores quedan bloqueadas | Es preferible esperar a ofrecer algo que puede fallar. |
| El email de uno mismo se compara con el de la sesión | Es el mismo criterio del backend. |
| Tras cambiar el propio email o contraseña se hace logout | El token guarda el email anterior: `/me` respondería 404. Cambiar la contraseña además revoca la sesión en el backend. |
| Dos esquemas, alta y edición | La contraseña es obligatoria solo al crear. |

## 4. Riesgos

- Dos administradores que se degradan a la vez: el backend acepta esa carrera. La pantalla no la puede evitar.
