# Plan técnico: Spec 03

Cómo se implementa [`spec.md`](spec.md) respetando la [constitución](../constitution.md).
Rutas relativas a `src/`.

## 1. Contrato de la API

| Petición | Respuesta |
|---|---|
| `POST /api/auth/login` `{ email, password }` | 200 usuario; 400 con `errors`; 401 con mensaje genérico. Sin CSRF |
| `POST /api/auth/refresh` | 200 usuario; 401 si el token no vale; 403 sin CSRF |
| `POST /api/auth/logout` | 204 |
| `GET /api/auth/me` | 200 usuario; 401 |

Usuario: `{ id, email, role, enabled, createdAt, updatedAt }`. La spec 13 agrega `permissions`.

## 2. Archivos

| Archivo | Contenido |
|---|---|
| `schemas/auth.ts` | `loginSchema`, `sessionUserSchema` |
| `services/authService.ts` | `login`, `logout`, `getCurrentUser` (devuelve `null` ante un 401) |
| `lib/http.ts`, `lib/sessionLock.ts` | Detección del 401 y renovación única; bloqueo común a las pestañas |
| `hooks/useAuth.ts` | `useCurrentUser`, `useLogin`, `useLogout` |
| `lib/permissions.ts` | `can(user, permission)`: único lugar que traduce rol a permisos |
| `stores/useLogoutStore.ts` | Distingue salir a propósito de que la sesión venza |
| `lib/loginRedirect.ts` | Valida la página de destino que viaja en el `state` |
| `components/auth/{RequireAuth,LoginForm,RequirePermission}.tsx`, `pages/{LoginPage,ForbiddenPage}.tsx` | |

## 3. Renovación única

1. Una petición recibe 401. Si era login, refresh o logout, se devuelve el error.
2. Si en esta pestaña ya hay una renovación en curso, se espera esa misma promesa.
3. Si no, se pide `navigator.locks.request('session')`, que es común a todas las pestañas.
4. Dentro del bloqueo se llama a `/api/auth/me`. Si responde 200, otra pestaña ya renovó y no hace falta hacerlo. Si responde 401, se llama a `/refresh`.
5. Se repite la petición original **una vez**. Si vuelve a dar 401, es el error final.

El logout usa el mismo bloqueo, para no cruzarse con una renovación.

## 4. Decisiones

| Decisión | Motivo |
|---|---|
| La sesión es una query (`['session']`), no un store | Es un dato del servidor; evita tenerlo duplicado. |
| `getCurrentUser` devuelve `null` sin sesión | «Sin sesión» es un resultado normal, no un error. |
| Un 401 final pone `['session']` en `null` desde el `QueryCache` y el `MutationCache` | `RequireAuth` reacciona solo, sin effects ni redirecciones desde `http.ts`. |
| La página pedida viaja en el `state` de React Router | No se puede manipular desde un enlace externo. |
| `can()` en un solo archivo | En la spec 13 solo cambia ese archivo. |

## 5. Riesgos

- `navigator.locks` solo existe en HTTPS o `localhost`. Sin él se usa solo la promesa de la pestaña.
- Si la página se cierra o recarga justo durante una renovación y la respuesta se pierde, el siguiente intento usa el token viejo y el backend cierra las sesiones. `keepalive` reduce el riesgo; eliminarlo exigiría un margen de gracia en el backend.
- Con `JWT_COOKIE_SECURE=true`, Safari no guarda las cookies en `http://localhost`. En local debe ser `false`.
- Cambiar el rol de alguien no afecta su access token vigente: puede tardar hasta 15 minutos.
