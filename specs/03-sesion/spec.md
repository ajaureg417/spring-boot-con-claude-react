# Spec 03: Sesión

| | |
|---|---|
| Fase | C |
| Repo | `4-react` |
| Estado | Pendiente |
| Depende de | Spec 02 |
| La necesitan | Specs 04, 05 y 13 |
| Constitución | [`../constitution.md`](../constitution.md) |

## Resumen

Iniciar y cerrar sesión contra el backend, mantenerla viva sin molestar al usuario y
mostrar solo lo que su rol permite.

## Contexto

El `access_token` dura 15 minutos y el `refresh_token` 7 días, ambos en cookies
`HttpOnly`. Cada renovación invalida el refresh token usado. Si llega uno ya usado, el
backend lo toma como robo y **cierra todas las sesiones del usuario**. Dos renovaciones
simultáneas con el mismo token producirían justo eso.

## Historias de usuario

- **HU-03-1** Como usuario quiero iniciar sesión y volver a la página que pedí.
- **HU-03-2** Como usuario quiero seguir trabajando pasados 15 minutos sin volver a entrar.
- **HU-03-3** Como usuario quiero cerrar sesión, para proteger los datos en un equipo compartido.
- **HU-03-4** Como `USER` quiero ver solo las acciones que puedo realizar.

## Criterios de aceptación

**CA-03-1 Login**
- Dado que no tengo sesión, cuando abro `/customers`, entonces voy a `/login` y, al entrar, vuelvo a `/customers` con sus filtros.
- Cuando las credenciales son incorrectas, entonces veo el mensaje del backend, conservo el email y el campo de contraseña queda vacío.
- Cuando ya tengo sesión y abro `/login`, entonces voy al inicio.

**CA-03-2 Renovación**
- Dado un access token vencido y un refresh token válido, cuando la página hace varias peticiones a la vez, entonces se llama a `/refresh` una sola vez y todas terminan bien.
- Dadas dos pestañas con el access token vencido, cuando ambas piden datos a la vez, entonces las dos siguen conectadas.
- Cuando el refresh token tampoco vale, entonces voy a `/login` con el aviso «Tu sesión venció».
- Un 401 del login no intenta renovar.

**CA-03-3 Logout**
- Cuando cierro sesión, entonces voy a `/login` y el botón atrás no muestra datos anteriores.
- Las otras pestañas descubren el cierre en su siguiente petición.

**CA-03-4 Permisos**
- Dado un `USER`, entonces no ve «Usuarios» ni botones para crear, editar o eliminar.
- Dado un `USER`, cuando escribe `/users` en la barra, entonces ve una página de acceso no permitido.

## Requisitos funcionales

| ID | Requisito |
|---|---|
| RF-03-01 | Login con email y contraseña contra `/api/auth/login`, con errores visibles. |
| RF-03-02 | Rutas protegidas que recuerdan la página pedida. |
| RF-03-03 | Ante un 401, renovar una sola vez entre todas las peticiones y pestañas, y repetir la petición. |
| RF-03-04 | Sesión vencida: ir al login con un aviso. |
| RF-03-05 | Logout que borra los datos guardados en memoria. |
| RF-03-06 | Navegación, rutas y acciones según el rol. |

## Requisitos no funcionales

| ID | Requisito |
|---|---|
| RNF-03-01 | El frontend nunca lee ni guarda tokens o contraseñas. |
| RNF-03-02 | La página de destino tras el login no sale de la URL, para evitar redirecciones a otros sitios. |
| RNF-03-03 | `README.md` y `CLAUDE.md` explican la sesión y la renovación. |

## Fuera de alcance

- Registro, recuperación de contraseña y cambio de la propia contraseña desde un perfil: la API no los ofrece.
