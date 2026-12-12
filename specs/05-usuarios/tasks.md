# Tareas: Spec 05 (Fase E)

Se ejecutan **una a una** con la skill `sdd-next-task`. Definición de "hecho" en la
[constitución](../constitution.md#5-calidad-definición-de-hecho). Rama `feature/usuarios`.
Rutas relativas a `src/` salvo que se indique.

- [x] **E-01** Datos de usuarios y reglas de protección
  - Depende de: D-08
  - Cubre: RF-05-06, RF-05-07, RNF-05-01
  - Archivos: `schemas/user.ts`, `services/userService.ts`, `hooks/useUsers.ts`, `lib/{queryKeys,userRules,listSearch}.ts`
  - Hecho cuando: existen los hooks y el conteo de administradores habilitados; `userRules` cubre uno mismo, último administrador, administrador deshabilitado y conteo desconocido
  - Verificación: `npm run build && npm run lint`; casos de `userRules` con Node; listado real con sesión
  - Commit: "Agrega los datos y las reglas de usuarios"

- [x] **E-02** Listado, búsqueda y filtros
  - Depende de: E-01
  - Cubre: RF-05-01, RF-05-02
  - Archivos: `pages/UsersPage.tsx`, `components/users/{UserTable,UserFilters}.tsx`, `hooks/useUserFilters.ts`, `App.tsx`, `components/layout/Navbar.tsx`
  - Hecho cuando: se cumple CA-05-1; un `USER` no llega a la pantalla
  - Verificación: `npm run build && npm run lint`; navegador como `ADMIN` y `USER`; 375 px
  - Nota: lo común con clientes pasó a `hooks/useListFilters.ts` y `components/ui/ListResults.tsx`; los dos listados los usan.
  - Commit: "Agrega el listado de usuarios"

- [x] **E-03** Detalle y alta
  - Depende de: E-02
  - Cubre: RF-05-03, RF-05-04, RF-05-10, RNF-05-01
  - Archivos: `pages/{UserDetailPage,UserCreatePage}.tsx`, `components/users/UserForm.tsx`, `App.tsx`
  - Hecho cuando: se cumple CA-05-2
  - Verificación: `npm run build && npm run lint`; navegador en la base local; el usuario escribe la contraseña de prueba o acuerda una ficticia
  - Commit: "Agrega el detalle y el alta de usuarios"

- [x] **E-04** Editar y cambiar el rol
  - Depende de: E-03
  - Cubre: RF-05-05, RF-05-06, RF-05-07, RF-05-08, RF-05-10, RF-05-11
  - Archivos: `pages/UserEditPage.tsx`, `components/users/UserForm.tsx`, `App.tsx`
  - Hecho cuando: se cumplen CA-05-3, CA-05-4 y CA-05-5 para la edición
  - Verificación: `npm run build && npm run lint`; navegador con uno y con dos administradores; 409 provocado con datos viejos en otra pestaña
  - Nota: el 409 se comprobó con una respuesta simulada. Con un usuario protegido, el rol y el estado se ven pero no son campos.
  - Commit: "Agrega la edición de usuarios y el cambio de rol"

- [x] **E-05** Eliminar usuarios
  - Depende de: E-04
  - Cubre: RF-05-06, RF-05-07, RF-05-08, RF-05-09, RF-05-10
  - Archivos: `pages/{UsersPage,UserDetailPage}.tsx`, `components/users/UserTable.tsx`
  - Hecho cuando: se cumplen CA-05-5 y CA-05-6
  - Verificación: `npm run build && npm run lint`; navegador con usuarios de prueba creados para eso
  - Nota: el caso del último administrador se comprobó en `userRules` con Node, no en pantalla: exigiría dejar sin rol al administrador real de la base local.
  - Commit: "Agrega la eliminación de usuarios con confirmación"

- [x] **E-06** Documentar la fase E
  - Depende de: E-05
  - Cubre: RNF-05-02
  - Archivos: `README.md`, `CLAUDE.md`, `specs/05-usuarios/spec.md` (estado), `specs/README.md`
  - Hecho cuando: `CLAUDE.md` indica que las protecciones viven en `lib/userRules.ts`
  - Verificación: `npm run build && npm run lint`; enlaces revisados
  - Commit: "Documenta la administración de usuarios"
  - Al cerrar: preguntar al usuario si hace merge de `feature/usuarios` a `main` y push
