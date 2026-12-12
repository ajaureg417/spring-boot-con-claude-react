# Spec 05: Usuarios

| | |
|---|---|
| Fase | E |
| Repo | `4-react` |
| Estado | Pendiente |
| Depende de | Spec 04 (patrón de listado); spec 01 del backend (hecha) |
| La necesitan | Spec 13 |
| Constitución | [`../constitution.md`](../constitution.md) |

## Resumen

El administrador lista, ve, crea, edita y elimina usuarios, y cambia su rol, sin poder
dejar el sistema sin administradores.

## Historias de usuario

- **HU-05-1** Como `ADMIN` quiero buscar usuarios y filtrarlos por rol y estado.
- **HU-05-2** Como `ADMIN` quiero crear usuarios con un rol.
- **HU-05-3** Como `ADMIN` quiero cambiar el rol de un usuario.
- **HU-05-4** Como `ADMIN` quiero saber por qué no puedo hacer un cambio antes de intentarlo.

## Criterios de aceptación

**CA-05-1 Listado**
- Cuando busco por email y filtro por rol y estado, entonces veo solo los que cumplen todo, con el mismo comportamiento de URL, página y orden que clientes.
- Entonces mi propio usuario aparece señalado.

**CA-05-2 Crear**
- Cuando creo un usuario con email, contraseña y rol, entonces aparece en el listado y veo el mensaje flash.
- Cuando la contraseña tiene menos de 8 caracteres o más de 72, entonces se avisa en el campo.
- Cuando el email ya existe, entonces el error aparece en el campo email.

**CA-05-3 Editar y cambiar rol**
- Cuando dejo la contraseña vacía, entonces se conserva la actual.
- Cuando quito `ADMIN` a alguien, entonces se pide confirmación y se avisa que puede conservar el acceso hasta 15 minutos.

**CA-05-4 Tu propio usuario**
- Dado mi propio usuario, entonces no puedo eliminarlo, deshabilitarlo ni quitarle `ADMIN`, y veo el motivo.
- Cuando cambio mi email o mi contraseña, entonces se avisa antes de guardar; al guardar se cierra la sesión y vuelvo a entrar con los datos nuevos.

**CA-05-5 Último administrador**
- Dado que queda un solo `ADMIN` habilitado, entonces nadie puede eliminarlo, deshabilitarlo ni cambiarle el rol desde la pantalla, y se ve el motivo.
- Dados dos `ADMIN` habilitados, cuando elimino o degrado al otro, entonces funciona.
- Cuando la pantalla tiene datos viejos y el backend responde 409, entonces veo su mensaje y los datos se actualizan.

**CA-05-6 Eliminar**
- Cuando pulso «Eliminar», entonces el modal muestra el email; al confirmar, veo el mensaje flash.

## Requisitos funcionales

| ID | Requisito |
|---|---|
| RF-05-01 | Listado paginado y ordenable de usuarios, solo para `ADMIN`. |
| RF-05-02 | Búsqueda por email y filtros por rol y estado en el sidebar. |
| RF-05-03 | Detalle con rol, estado y fechas. |
| RF-05-04 | Crear un usuario con email, contraseña, rol y estado. |
| RF-05-05 | Editar un usuario y cambiar su rol. |
| RF-05-06 | Impedir eliminarse, deshabilitarse o quitarse `ADMIN` a uno mismo, con el motivo visible. |
| RF-05-07 | Impedir eliminar, deshabilitar o degradar al último `ADMIN` habilitado, con el motivo visible. |
| RF-05-08 | Mostrar el 409 del backend cuando la pantalla no pudo anticiparlo. |
| RF-05-09 | Eliminar con `ConfirmDialog`. |
| RF-05-10 | Mensaje flash al crear, editar y eliminar. |
| RF-05-11 | Cerrar la sesión al cambiar el propio email o contraseña, con aviso previo. |

## Requisitos no funcionales

| ID | Requisito |
|---|---|
| RNF-05-01 | La contraseña no se guarda en cache, URL ni registros, y su campo usa `autocomplete="new-password"`. |
| RNF-05-02 | `README.md` y `CLAUDE.md` describen la pantalla y sus protecciones. |

## Fuera de alcance

- Buscar usuarios por nombre o apellido: no existen en la API, solo el email.
- Filtrar usuarios por fecha: la API no lo ofrece; se puede ordenar por fecha de alta.
- Crear roles: spec 13.
