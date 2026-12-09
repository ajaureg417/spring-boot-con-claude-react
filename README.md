# Frontend React del curso Spring Boot con Claude Code

Frontend en React + TypeScript que consume la API REST del backend Spring Boot
(carpeta hermana `../3-spring-api`). Esa API gestiona clientes, facturas y
usuarios. Proyecto del curso de Spring Boot con Claude Code.

> **Estado actual:** el repositorio contiene la configuración para Claude Code
> (`CLAUDE.md`) y la skill `react-rules`, que genera el proyecto y define cómo
> se escribe su código. La aplicación React todavía no está generada (ver
> [Generar el proyecto](#generar-el-proyecto)).

## Stack

| Pieza | Elección |
|---|---|
| Lenguaje | TypeScript (strict) |
| UI | React ≥ 19.3.1 |
| Build | Vite + `@vitejs/plugin-react` |
| Estilos | Tailwind CSS 4 (`@tailwindcss/vite`) |
| Rutas | React Router (`createBrowserRouter`) |
| Datos de la API | TanStack Query (+ devtools) |
| Estado global | Zustand |
| Validación | Zod 4 |
| Formularios | React Hook Form + `@hookform/resolvers` |
| Lint | oxlint (`rules-of-hooks`, `exhaustive-deps`) |

## Requisitos

- Node.js ≥ 22.22 y npm (React Router 8 pide Node ≥ 22.22).
- Bash para el script de generación (en Windows, Git Bash).
- El backend `3-spring-api` corriendo en `http://localhost:8080`, con su base
  PostgreSQL (ver el README del backend).
- Opcional: [Claude Code](https://claude.com/claude-code) para trabajar con las skills.

## Generar el proyecto

El proyecto se genera con el script de la skill `react-rules`; no se arma el
`package.json` a mano:

```bash
bash .claude/skills/react-rules/scripts/create_project.sh .
```

El script:

1. Crea la plantilla oficial de Vite (`react-ts`) en una carpeta temporal.
2. Le superpone la plantilla de la skill (`assets/template/`): layout, componentes base, `lib/http.ts`, React Query y el proxy de Vite.
3. La copia aquí **sin sobrescribir** archivos existentes (`CLAUDE.md`, `README.md`, `.claude/`...).
4. Instala todas las dependencias en su última versión y comprueba que React sea ≥ 19.3.1.
5. Verifica con `npm run build` y `npm run lint`.

Si ya existe un `package.json`, el script no hace nada.

## Comandos

```bash
npm install      # instalar dependencias (después de clonar)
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
├── App.tsx               # router con Layout como ruta raíz
├── index.css             # @import 'tailwindcss'
├── components/
│   ├── layout/           # Layout, Header, Navbar, Footer (header / nav / main / footer)
│   ├── ui/               # Button, Input, FormField...
│   └── {recurso}/        # componentes de un recurso (CustomerForm, CustomerList...)
├── pages/                # una página por ruta; orquesta hooks y componentes
├── hooks/                # custom hooks de datos (React Query) y de UI
├── stores/               # stores de Zustand (estado global del cliente)
├── schemas/              # esquemas Zod + tipos con z.infer
├── services/             # funciones que llaman a la API
└── lib/                  # http.ts, queryClient.ts, queryKeys.ts, utilidades puras
```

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

Endpoints principales del backend:

| Recurso | Ruta | Acceso |
|---|---|---|
| Autenticación | `/api/auth` (`csrf`, `login`, `refresh`, `logout`, `me`) | Público, salvo `me` |
| Clientes | `/api/customers` (paginado, filtros, exportación) | Lectura `USER`/`ADMIN`; escritura `ADMIN` |
| Facturas | `/api/invoices` (+ `/stats`) | Lectura `USER`/`ADMIN`; escritura `ADMIN` |
| Usuarios | `/api/users` | Solo `ADMIN` |

El contrato completo (DTOs, filtros, paginación, errores) está en el
`README.md` y el `CLAUDE.md` del backend. El `CLAUDE.md` de este proyecto los
importa para que Claude Code los tenga siempre en contexto.

## Trabajo con Claude Code

| Archivo | Para qué |
|---|---|
| [`CLAUDE.md`](CLAUDE.md) | Instrucciones del proyecto: stack, comandos, convenciones e import de la documentación del backend |
| [`.claude/skills/react-rules/`](.claude/skills/react-rules/SKILL.md) | Skill del proyecto: genera el proyecto y aplica las [Reglas de React](https://react.dev/reference/rules) y los patrones de cada capa |
| [`references/rules-of-react.md`](.claude/skills/react-rules/references/rules-of-react.md) | Guía de las Reglas de React y de los antipatrones de `useEffect`, con ejemplos ❌/✅ |
| [`references/patterns.md`](.claude/skills/react-rules/references/patterns.md) | Patrones verificados: esquema Zod, servicio, hooks de React Query, Zustand, formularios, páginas, rutas, CSRF |
| `react-rules.skill` | La skill empaquetada, para instalarla en otros proyectos |

Para el diseño visual se usa además la skill global **frontend-design**
(instalada en `~/.claude/skills/`, fuera del repositorio):

```bash
npx skills add https://github.com/anthropics/skills --skill frontend-design -g -a claude-code --copy
```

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
