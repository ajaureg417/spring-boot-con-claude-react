# Especificaciones del frontend (SDD)

Desarrollo orientado a especificaciones: primero se acuerda **qué** se construye y
**cómo se comprueba**; después se implementa **una tarea a la vez**.

- [`constitution.md`](constitution.md): reglas que toda tarea respeta.
- `spec.md`: qué y por qué (historias, criterios de aceptación, requisitos).
- `plan.md`: cómo (contrato de la API, archivos, decisiones, riesgos).
- `tasks.md`: tareas con dependencias, verificación y mensaje de commit.

Para avanzar, pide «siguiente tarea» (skill
[`sdd-next-task`](../.claude/skills/sdd-next-task/SKILL.md)). Cada tarea se implementa,
se verifica, se marca `[x]`, se guarda en un commit local y se detiene para revisión.

## Fases

En orden de ejecución:

| Fase | Spec | Repo | Avance | Estado |
|---|---|---|---|---|
| B | [02 Base e interfaz](02-base-ui/spec.md) ([tareas](02-base-ui/tasks.md)) | `4-react` | 7 / 7 | Hecha |
| C | [03 Sesión](03-sesion/spec.md) ([tareas](03-sesion/tasks.md)) | `4-react` | 5 / 5 | Hecha |
| D | [04 Clientes](04-clientes/spec.md) ([tareas](04-clientes/tasks.md)) | `4-react` | 8 / 8 | Hecha |
| E | [05 Usuarios](05-usuarios/spec.md) ([tareas](05-usuarios/tasks.md)) | `4-react` | 6 / 6 | Hecha |
| M | [13 Roles](../../3-spring-api/specs/13-roles/spec.md) ([tareas](../../3-spring-api/specs/13-roles/tasks.md)) | ambos | 9 / 9 | Hecha |
| F | [06 Cierre](06-cierre/spec.md) ([tareas](06-cierre/tasks.md)) | `4-react` | 3 / 4 | En curso (F-03 espera la URL del backend) |

Las specs 01 y 09 a 12 (fases A, I, J, K y L) están en
[`3-spring-api/specs/`](../../3-spring-api/specs/). Sus cambios de backend están hechos. Las
partes de frontend de las specs 09 a 12 **no existen en este repositorio**: facturas,
dashboard y exportación quedan fuera del alcance actual. Los números 07 y 08 no se usan.

## Trazabilidad del pedido

| Pedido | Requisitos |
|---|---|
| React en su última versión, Tailwind, diseño moderno y profesional | RF-02-01, RF-02-02, RF-02-03 |
| Flash al crear, modificar o eliminar clientes y usuarios | RF-02-04, RF-04-11, RF-05-10 |
| Flash arriba, 5 segundos, desaparece solo, se cierra con X | RF-02-04, RF-02-05 |
| Administrar clientes | RF-04-08, RF-04-09, RF-04-10 |
| Ver y listar usuarios | RF-05-01, RF-05-03 |
| Crear usuarios | RF-05-04 |
| Cambiar el rol de un usuario | RF-05-05, RF-13-11 |
| Crear nuevos roles | RF-13-01, RF-13-05, RF-13-10 |
| Un administrador no puede eliminarse a sí mismo | RF-05-06 |
| No eliminar ni degradar al único administrador | RF-05-07, RF-05-08 |
| Modal de confirmación en vez de `alert()` / `confirm()` | RF-02-06, RF-04-10, RF-05-09, RF-13-10 |
| Paginación en listas y tablas | RF-02-08, RF-04-02, RF-05-01 |
| Búsqueda por nombre, apellido y correo | RF-04-03, RF-05-02 |
| Filtros por fecha y otros datos | RF-04-04, RF-05-02 |
| Filtros en un sidebar izquierdo colapsable | RF-02-07, RF-04-04, RF-05-02 |
| Integración con Spring Boot (JWT y CSRF) | RF-02-01, RF-03-01, RF-03-03 |
| Planificación paso a paso | Este índice y `sdd-next-task` |
