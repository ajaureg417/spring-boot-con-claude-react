# Tareas: Spec 03 (Fase C)

Se ejecutan **una a una** con la skill `sdd-next-task`. Definición de "hecho" en la
[constitución](../constitution.md#5-calidad-definición-de-hecho). Rama `feature/sesion`.
Rutas relativas a `src/` salvo que se indique.

- [x] **C-01** Datos de la sesión
  - Depende de: B-07
  - Cubre: RF-03-01, RNF-03-01
  - Archivos: `schemas/auth.ts`, `services/authService.ts`, `hooks/useAuth.ts`, `lib/{queryKeys,queryClient}.ts`
  - Hecho cuando: `useCurrentUser` da `null` sin sesión y el usuario con sesión; un 401 final en cualquier query o mutación deja la sesión en `null`
  - Verificación: `npm run build && npm run lint`; navegador sin sesión contra el backend
  - Nota: entrar o salir borra del cache los datos del usuario anterior. Las peticiones rechazadas (4xx) ya no se reintentan. Los casos con sesión se probaron con respuestas simuladas; la sesión real se comprueba en C-03.
  - Commit: "Agrega los datos de la sesión"

- [x] **C-02** Renovación única del token
  - Depende de: C-01
  - Cubre: RF-03-03
  - Archivos: `lib/http.ts`, `lib/sessionLock.ts`, `services/authService.ts`
  - Hecho cuando: cinco peticiones simultáneas con 401 producen un solo `/refresh`; el login fallido no renueva; una petición se repite como máximo una vez
  - Verificación: `npm run build && npm run lint`; servidor simulado que rechaza un refresh token reutilizado, con peticiones en paralelo
  - Nota: si `/refresh` falla por la red o con un 5xx, se muestra ese error y la sesión no se da por terminada. Probado también con dos pestañas contra el servidor simulado; con el backend real se repite en C-03.
  - Commit: "Renueva la sesión una sola vez entre peticiones y pestañas"

- [x] **C-03** Login y rutas protegidas
  - Depende de: C-02
  - Cubre: RF-03-01, RF-03-02, RF-03-04, RNF-03-02
  - Archivos: `pages/LoginPage.tsx`, `components/auth/{RequireAuth,LoginForm}.tsx`, `lib/{loginRedirect,http}.ts`, `App.tsx`
  - Hecho cuando: se cumplen CA-03-1 y CA-03-2, incluidas las dos pestañas reales
  - Verificación: `npm run build && npm run lint`; navegador con la sesión iniciada por el usuario, con el backend local arrancado con `APP_JWT_ACCESSTOKENEXPIRATION=1m` (la cookie es `HttpOnly` y no se puede borrar desde la página)
  - Nota: todas las páginas salvo `/login` exigen sesión. El aviso de sesión vencida aparece si venció con la aplicación abierta; al abrirla de nuevo ya vencida se va al login sin aviso, porque no se puede distinguir de no haber entrado nunca.
  - Commit: "Agrega el login y las rutas protegidas"

- [x] **C-04** Usuario en el header, logout y permisos
  - Depende de: C-03
  - Cubre: RF-03-05, RF-03-06
  - Archivos: `components/layout/{Header,Navbar,UserMenu}.tsx`, `components/auth/{RequireAuth,RequirePermission}.tsx`, `pages/ForbiddenPage.tsx`, `lib/permissions.ts`, `hooks/useAuth.ts`, `stores/useLogoutStore.ts`, `App.tsx`
  - Hecho cuando: se cumplen CA-03-3 y CA-03-4
  - Verificación: `npm run build && npm run lint`; navegador como `ADMIN` y como `USER`
  - Nota: `/users` ya exige `USERS_MANAGE`, pero su página llega en la fase E: hasta entonces un `ADMIN` ve «Esta página no existe». Al salir a propósito no se muestra el aviso de sesión vencida ni se recuerda la página anterior.
  - Commit: "Agrega el cierre de sesión y los permisos por rol"

- [ ] **C-05** Documentar la fase C
  - Depende de: C-04
  - Cubre: RNF-03-03
  - Archivos: `README.md`, `CLAUDE.md`, `specs/03-sesion/spec.md` (estado), `specs/README.md`
  - Hecho cuando: queda escrito por qué la renovación es única y cómo usar `can()`
  - Verificación: `npm run build && npm run lint`; enlaces revisados
  - Commit: "Documenta la sesión"
  - Al cerrar: preguntar al usuario si hace merge de `feature/sesion` a `main` y push
