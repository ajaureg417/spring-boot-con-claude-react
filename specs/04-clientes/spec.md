# Spec 04: Clientes

| | |
|---|---|
| Fase | D |
| Repo | `4-react` |
| Estado | En curso |
| Depende de | Specs 02 y 03; spec 01 del backend (hecha) |
| La necesitan | Spec 13 |
| Constitución | [`../constitution.md`](../constitution.md) |

## Resumen

Buscar, filtrar, ver, crear, editar y eliminar clientes.

## Historias de usuario

- **HU-04-1** Como usuario quiero encontrar un cliente por nombre, apellido o correo.
- **HU-04-2** Como usuario quiero filtrar por fechas, estado y ciudad, para trabajar con un grupo concreto.
- **HU-04-3** Como usuario quiero compartir o recargar una búsqueda sin perderla.
- **HU-04-4** Como `ADMIN` quiero crear, editar y eliminar clientes.

## Criterios de aceptación

**CA-04-1 Listado**
- Dado que hay 20 clientes, cuando abro `/customers`, entonces veo 10 y la paginación indica 20.
- Cuando cambio de página u ordeno, entonces la tabla anterior sigue visible, atenuada, hasta que llegan los datos.
- Cuando no hay resultados con filtros, entonces se ofrece «Limpiar filtros».
- Cuando la API falla, entonces veo el motivo y un botón para reintentar.

**CA-04-2 Búsqueda y filtros**
- Cuando escribo en el buscador, entonces se consulta 300 ms después de la última tecla.
- Cuando combino filtros, entonces solo veo clientes que cumplen todos.
- Cuando cambio un filtro, entonces vuelvo a la página 1.
- Cuando «desde» es posterior a «hasta», entonces veo el aviso junto a las fechas y no se consulta a la API.

**CA-04-3 URL**
- Cuando recargo, uso el botón atrás o comparto la dirección, entonces veo los mismos filtros, orden y página.
- Cuando la URL trae un valor inválido (`?page=abc`), entonces se ignora ese valor y se conservan los demás.
- Cuando la página pedida ya no existe, entonces se muestra la última disponible.

**CA-04-4 Crear y editar**
- Cuando guardo datos válidos, entonces veo el mensaje flash y el listado está actualizado.
- Cuando el email ya existe, entonces el error aparece en el campo email y no pierdo lo escrito.
- Cuando el backend devuelve errores por campo, entonces aparecen en sus campos.
- Cuando paso de editar un cliente a otro, entonces el formulario muestra los datos del segundo.

**CA-04-5 Eliminar**
- Cuando pulso «Eliminar», entonces el modal nombra al cliente y avisa que también se eliminan sus facturas y que no se puede deshacer desde la aplicación.
- Cuando confirmo, entonces desaparece del listado y veo el mensaje flash.
- Cuando era el único de la última página, entonces paso a la anterior.
- Cuando otra persona ya lo eliminó (404), entonces se explica y el listado se actualiza.

**CA-04-6 Permisos**
- Dado un `USER`, entonces ve listado y detalle, sin acciones de escritura, y las rutas de alta y edición le muestran acceso no permitido.

## Requisitos funcionales

| ID | Requisito |
|---|---|
| RF-04-01 | Esquemas, servicio y hooks de clientes según el contrato de la API. |
| RF-04-02 | Listado paginado (10, 20 o 50), con orden por columna. |
| RF-04-03 | Búsqueda por nombre, apellido, correo y ciudad. |
| RF-04-04 | Filtros en el sidebar: estado, ciudad, nacimiento desde/hasta y alta desde/hasta. |
| RF-04-05 | Filtros, orden y página en la URL, validados. |
| RF-04-06 | Aviso de rango de fechas invertido antes de consultar. |
| RF-04-07 | Detalle con todos los datos y las fechas de alta y última edición. |
| RF-04-08 | Crear un cliente. |
| RF-04-09 | Editar un cliente, con errores del backend por campo. |
| RF-04-10 | Eliminar con `ConfirmDialog`, que avisa de las facturas. |
| RF-04-11 | Mensaje flash al crear, editar y eliminar. |
| RF-04-12 | Acciones de escritura solo para quien tiene permiso. |

## Requisitos no funcionales

| ID | Requisito |
|---|---|
| RNF-04-01 | Las respuestas atrasadas de una búsqueda anterior se descartan. |
| RNF-04-02 | Las fechas se muestran en formato local sin cambiar de día por la zona horaria. |
| RNF-04-03 | `README.md` y `CLAUDE.md` describen la pantalla y el patrón de listado. |

## Fuera de alcance

- Exportar a CSV, Excel, PDF o XML (la API lo permite).
- Facturas del cliente.
- Restaurar clientes eliminados: la API no lo ofrece.
- Buscar nombre y apellido juntos («Ana Pérez»): la API compara el texto con cada campo por separado.
- Buscar sin tildes («concepcion»): la API distingue las tildes.
