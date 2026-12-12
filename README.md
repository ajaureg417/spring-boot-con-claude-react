# Padrón: frontend React del curso Spring Boot con Claude Code

Frontend en React + TypeScript que consume la API REST del backend Spring Boot
(carpeta hermana `../3-spring-api`). Esa API gestiona clientes, facturas y
usuarios. Proyecto del curso de Spring Boot con Claude Code.

> **Estado actual:** están listas la sesión (entrar, salir, renovación y permisos por rol) y la
> administración de clientes, usuarios y roles. Falta publicarlo. El avance está en [`specs/README.md`](specs/README.md).

## Stack

| Pieza | Elección |
|---|---|
| Lenguaje | TypeScript (strict) |
| UI | React ≥ 19.3.1 |
| Build | Vite + `@vitejs/plugin-react` |
| Estilos | Tailwind CSS 4 (`@tailwindcss/vite`), fuente Archivo (`@fontsource-variable/archivo`) |
| Rutas | React Router (`createBrowserRouter`) |
| Datos de la API | TanStack Query (+ devtools) |
| Estado global | Zustand |
| Validación | Zod 4 |
| Formularios | React Hook Form + `@hookform/resolvers` |
| Lint | oxlint (`rules-of-hooks`, `exhaustive-deps`) |

## Requisitos

- Node.js ≥ 22.22 y npm (React Router 8 pide Node ≥ 22.22).
- El backend `3-spring-api` corriendo en `http://localhost:8080`, con su base
  PostgreSQL (ver el README del backend).
- Opcional: [Claude Code](https://claude.com/claude-code) para trabajar con las skills.

## Puesta en marcha

1. Levanta el backend en `http://localhost:8080` (ver su README).
2. Instala y arranca el frontend:

```bash
npm install
npm run dev
```

3. Abre `http://localhost:5173` y entra con el administrador que creó el backend:
   `ADMIN_EMAIL` y `ADMIN_PASSWORD` de su archivo `.env`.

## Comandos

```bash
npm run dev      # servidor de desarrollo en http://localhost:5173
npm run build    # tsc -b (tipos) + build de Vite
npm run lint     # oxlint: reglas de hooks y dependencias de effects
npm run preview  # sirve el build de producción
```

Un cambio se da por terminado solo si `npm run build` y `npm run lint` pasan sin errores.

## Estructura

```
src/
├── main.tsx              # StrictMode + QueryClientProvider + devtools
├── App.tsx               # router: /login es pública; lo demás exige sesión. Cada página se descarga al entrar
├── index.css             # Tailwind e identidad visual: colores, fuente y animaciones en @theme
├── components/
│   ├── layout/           # Layout, Header, Navbar, Footer, FilterSidebar
│   ├── auth/             # LoginForm, RequireAuth, RequirePermission
│   ├── ui/               # piezas reutilizables (ver «Piezas de interfaz»)
│   └── {recurso}/        # componentes de un recurso (CustomerForm, CustomerList...)
├── pages/                # una página por ruta; orquesta hooks y componentes
├── hooks/                # custom hooks de datos (React Query) y de UI
├── stores/               # stores de Zustand (estado global del cliente)
├── schemas/              # esquemas Zod + tipos con z.infer
├── services/             # funciones que llaman a la API
└── lib/                  # http.ts, permissions.ts, queryClient.ts, queryKeys.ts, utilidades puras
```

## Piezas de interfaz

No conocen clientes ni usuarios: reciben props y emiten callbacks.

| Pieza | Para qué |
|---|---|
| `useFlashStore` + `FlashMessages` | Mensajes de éxito y error: arriba, 5 segundos, con X y pausa al pasar el cursor |
| `ConfirmDialog` | Confirmar una acción, con estado en curso y error |
| `FilterSidebar` | Filtros a la izquierda, colapsables; en móvil, panel sobre el contenido |
| `DataTable`, `Pagination` | Listado con orden por columna y paginación |
| `Skeleton`, `EmptyState`, `ErrorState` | Estados cargando, vacío y error |
| `ListResults` | Un listado en cada estado: cargando, error, vacío, página inexistente y tabla |
| `DetailList` | Los datos de un registro |
| `DetailState` | Página de un registro que está cargando, falló o no existe |
| `RowActions` | Editar y eliminar en cada fila de una tabla |
| `Button`, `ButtonLink`, `TextLink` | Acciones y enlaces |
| `Input`, `Select`, `Checkbox`, `DateRangeField`, `FormField`, `Badge` | Formularios y etiquetas. `FormField` enlaza el campo con su ayuda y su error |
| `PageTitle`, `PageLoading` | Título de la pestaña y espera a pantalla completa |

La dirección visual y sus motivos están en
[`specs/02-base-ui/plan.md`](specs/02-base-ui/plan.md#2-dirección-visual).

## Conexión con el backend

- **Proxy de Vite:** en desarrollo, `/api` se reenvía a `http://localhost:8080`
  (`vite.config.ts`). Para el navegador todo tiene el mismo origen, así que no
  hace falta CORS. En producción, el frontend va en Vercel con un *rewrite* de
  `/api/*` al backend.
- **Autenticación:** JWT en cookies `HttpOnly` (`access_token`, de 15 min, y
  `refresh_token`, de 7 días, con rotación). El frontend nunca lee ni guarda los
  tokens: `lib/http.ts` envía las cookies con `credentials: 'include'`.
- **CSRF:** en todo `POST`/`PUT`/`PATCH`/`DELETE`, `lib/http.ts` agrega la
  cabecera `X-XSRF-TOKEN` con el valor de la cookie `XSRF-TOKEN`.
- **Validación de respuestas:** cada respuesta se valida con su esquema Zod. Los
  errores del backend llegan como `ProblemDetail` (RFC 9457) y se exponen como
  `HttpError` con el `status` y el mensaje.
- **URL de la API:** por defecto es la del mismo origen. Para otra URL, define
  `VITE_API_URL` (ver `.env.example`).

## Sesión y permisos

**Entrar y salir.** Todas las páginas salvo `/login` exigen sesión (`RequireAuth`).
Quien llega sin ella va al login y, al entrar, vuelve a la página que pidió con sus
filtros. Si la sesión vence mientras usa la aplicación, el login lo avisa.

**Renovación única.** El `access_token` dura 15 minutos. Ante un 401, `lib/http.ts`
renueva la sesión y repite la petición una vez, sin que el usuario lo note. Nunca hay
dos renovaciones a la vez:

- Cada `refresh_token` sirve una sola vez. Si el backend recibe uno ya usado, lo toma
  como un robo y **cierra todas las sesiones del usuario**.
- Por eso las peticiones de una pestaña esperan la misma renovación, y las pestañas se
  turnan con un bloqueo del navegador (`lib/sessionLock.ts`). La que esperó comprueba
  primero si otra ya renovó.

**Permisos.** `can(user, permission)`, en `lib/permissions.ts`, es el único lugar que
decide qué puede hacer un usuario, con los `permissions` que el backend envía al entrar. El menú y las rutas (`RequirePermission`) lo usan para
decidir qué se muestra. Es comodidad, no seguridad: quien protege los datos es el
backend, que responde 403.

| Permiso | Quién lo tiene |
|---|---|
| `CUSTOMERS_READ`, `CUSTOMERS_WRITE` | Los roles que lo incluyan |
| `INVOICES_READ`, `INVOICES_WRITE` | Los roles que lo incluyan. Solo cuentan en la API: aquí no hay pantallas de facturas |
| `ACCESS_MANAGE` (usuarios y roles) | Solo `ADMIN`; no se puede asignar a otro rol |

Los detalles y los riesgos conocidos están en
[`specs/03-sesion/plan.md`](specs/03-sesion/plan.md#3-renovación-única).

## Clientes

| Ruta | Qué hace | Permiso |
|---|---|---|
| `/customers` | Listado con búsqueda, filtros, orden y paginación | `CUSTOMERS_READ` |
| `/customers/:id` | Detalle | `CUSTOMERS_READ` |
| `/customers/new`, `/customers/:id/edit` | Crear y editar | `CUSTOMERS_WRITE` |

- **La URL guarda la búsqueda:** filtros, orden y página se pueden recargar, compartir o
  recuperar con el botón atrás. Un valor inválido se ignora sin perder los demás.
- **Buscar** compara el texto con nombre, apellido, email y ciudad, cada uno por separado.
  La API distingue tildes: «concepcion» no encuentra «Concepción».
- **Eliminar** pide confirmación y elimina también las facturas del cliente. El backend
  conserva las filas ocultas, pero la aplicación no las puede recuperar.

## Usuarios

`/users`, `/users/new`, `/users/:id` y `/users/:id/edit`. Solo para `ADMIN`.

- **Se buscan por email** y se filtran por rol y estado. La API no guarda el nombre.
- **Protecciones:** nadie puede eliminarse, deshabilitarse ni quitarse el rol `ADMIN` a sí
  mismo, ni dejar el sistema sin un administrador habilitado. La pantalla bloquea la acción
  y dice el motivo; el backend lo vuelve a comprobar.
- **Quitar `ADMIN`** pide confirmación: quien tenga la sesión abierta puede conservar el
  acceso hasta 15 minutos, lo que dura su token.
- **Cambiar tu propio email o contraseña** cierra tu sesión, con aviso previo.

## Roles

`/roles`, `/roles/new` y `/roles/:id/edit`. Solo para `ADMIN`.

- **Crear un rol** es darle un nombre y elegir qué permite sobre clientes y facturas.
  Escribir incluye leer. El nombre no se puede cambiar después.
- **`USER` y `ADMIN`** son del sistema: se ven, pero no se editan ni se eliminan.
- **Un rol con usuarios** no se puede eliminar: antes hay que asignarles otro.
- **Al cambiar los permisos** de un rol se cierra la sesión de sus usuarios. Los anteriores
  pueden durar hasta 15 minutos.

## Publicar en Vercel

[`vercel.json`](vercel.json) tiene dos reglas, en este orden: `/api/*` va al backend y lo
demás a `index.html`, para que una dirección como `/customers/3` se pueda abrir directamente.
Para el navegador todo tiene el mismo origen, así que las cookies funcionan sin CORS.

1. **Migra la base del backend** con `specs/13-roles/migration.sql` de ese repositorio, antes de
   desplegarlo: en producción no crea tablas y, sin ellas, no arranca.
2. **Despliega el backend** (ver su README) y copia su URL.
3. **Cambia la dirección** `https://reemplaza-con-tu-backend.invalid` de `vercel.json` por esa URL.
   Es un marcador que no existe, a propósito. Comprueba que el servicio sea tuyo: por ahí pasan
   las contraseñas.
4. **Importa el repositorio en Vercel.** Detecta Vite solo. No definas `VITE_API_URL`.

En el plan gratis de Render el servicio se duerme: la primera petición puede tardar.

## Endpoints principales del backend

| Recurso | Ruta | Acceso |
|---|---|---|
| Autenticación | `/api/auth` (`csrf`, `login`, `refresh`, `logout`, `me`) | Público, salvo `me` |
| Clientes | `/api/customers` (paginado, filtros, exportación) | `CUSTOMERS_READ`; escritura `CUSTOMERS_WRITE` |
| Facturas | `/api/invoices` (+ `/stats`) | `INVOICES_READ`; escritura `INVOICES_WRITE` |
| Usuarios | `/api/users` | Solo `ADMIN` |
| Roles | `/api/roles` | Solo `ADMIN` |

El contrato completo (DTOs, filtros, paginación, errores) está en el
`README.md` y el `CLAUDE.md` del backend. El `CLAUDE.md` de este proyecto los
importa para que Claude Code los tenga siempre en contexto.

## Especificaciones (SDD)

Cada función se especifica en [`specs/`](specs/README.md) antes de escribirse: qué se
construye (`spec.md`), cómo (`plan.md`) y en qué tareas (`tasks.md`). Las tareas se
ejecutan una a una pidiendo «siguiente tarea» a Claude Code.

## Trabajo con Claude Code

| Archivo | Para qué |
|---|---|
| [`CLAUDE.md`](CLAUDE.md) | Instrucciones del proyecto: stack, comandos, convenciones e import de la documentación del backend |
| [`.claude/skills/react-rules/`](.claude/skills/react-rules/SKILL.md) | Skill del proyecto: genera el proyecto y aplica las [Reglas de React](https://react.dev/reference/rules) y los patrones de cada capa |
| [`.claude/skills/sdd-next-task/`](.claude/skills/sdd-next-task/SKILL.md) | Skill que ejecuta la siguiente tarea de `specs/`, la verifica y se detiene |
| [`references/rules-of-react.md`](.claude/skills/react-rules/references/rules-of-react.md) | Guía de las Reglas de React y de los antipatrones de `useEffect`, con ejemplos ❌/✅ |
| [`references/patterns.md`](.claude/skills/react-rules/references/patterns.md) | Patrones verificados: esquema Zod, servicio, hooks de React Query, Zustand, formularios, páginas, rutas, CSRF |
| `react-rules.skill` | La skill empaquetada, para instalarla en otros proyectos |

Para el diseño visual se usa además la skill global **frontend-design**
(instalada en `~/.claude/skills/`, fuera del repositorio):

```bash
npx skills add https://github.com/anthropics/skills --skill frontend-design -g -a claude-code --copy
```

El proyecto se generó con el script de `react-rules`
(`.claude/skills/react-rules/scripts/create_project.sh`). No hace falta volver a
ejecutarlo: si ya existe un `package.json`, no hace nada.

### Reglas principales

- Componentes pequeños y puros: sin side effects en el render y sin mutar props ni estado.
- Hooks solo en el nivel superior; lógica reutilizable en custom hooks.
- `useEffect` solo para sincronizar con sistemas externos. Nada de effects para
  estado derivado, eventos del usuario o pedir datos.
- Datos del backend con React Query, estado global del cliente con Zustand,
  formularios con React Hook Form + Zod, filtros compartibles en la URL.
- Tailwind para todos los estilos y HTML semántico (`header`, `nav`, `main`,
  `footer`, `section`, `article`).
- Textos de la interfaz en español; identificadores de código en inglés.
