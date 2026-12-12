# Spec 02: Base e interfaz

| | |
|---|---|
| Fase | B |
| Repo | `4-react` |
| Estado | En curso |
| Depende de | — |
| La necesitan | Specs 03, 04, 05, 06 y 13 |
| Constitución | [`../constitution.md`](../constitution.md) |

## Resumen

Dejar el proyecto conectado a la API y construir las piezas que comparten todas las
pantallas: layout, mensajes flash, modal de confirmación, sidebar de filtros y tabla.

## Historias de usuario

- **HU-02-1** Como usuario quiero una interfaz clara y consistente, para concentrarme en los datos.
- **HU-02-2** Como usuario quiero un aviso breve tras cada cambio, para saber que se guardó.
- **HU-02-3** Como usuario quiero confirmar antes de eliminar, para no perder datos por un clic.
- **HU-02-4** Como usuario quiero ocultar los filtros, para ver la tabla completa.

## Criterios de aceptación

**CA-02-1 Conexión con la API**
- Dado el backend en `:8080`, cuando pido `/api/auth/csrf` a Vite en `:5173`, entonces recibo 200.
- Cuando la API responde un `ProblemDetail`, entonces `HttpError.message` es su `detail` y `body` conserva `errors`.

**CA-02-2 Layout**
- Cuando abro cualquier página, entonces veo header con navegación, contenido y footer, y la página actual está marcada en el menú.
- En 375 px no hay desplazamiento horizontal de la página; solo la tabla puede desplazarse dentro de su contenedor.

**CA-02-3 Mensajes flash**
- Cuando se emite un mensaje, entonces aparece arriba del contenido y desaparece a los 5 segundos.
- Cuando pulso la X, entonces desaparece en el momento.
- Cuando el cursor o el foco están sobre el mensaje, entonces no desaparece; al salir, vuelve a contar 5 segundos.
- Cuando navego a otra página justo después de emitirlo, entonces sigue visible.
- Cuando hay varios, entonces cada uno tiene su propio tiempo.

**CA-02-4 Modal de confirmación**
- Cuando se abre, entonces el foco está en «Cancelar», el fondo no se puede usar y el foco no sale del modal.
- Cuando pulso Escape o «Cancelar», entonces se cierra sin hacer nada y el foco vuelve al botón que lo abrió.
- Mientras la acción está en curso, entonces los botones están bloqueados y Escape no lo cierra.
- Cuando la acción falla, entonces el modal sigue abierto con el motivo.

**CA-02-5 Sidebar de filtros**
- Cuando lo colapso, entonces la tabla ocupa todo el ancho y un botón muestra cuántos filtros hay activos.
- Cuando recargo, entonces conserva el estado abierto o cerrado.
- En móvil empieza cerrado y se abre como panel sobre el contenido.

**CA-02-6 Tabla y paginación**
- Cuando hay 20 registros y 10 por página, entonces leo «1 a 10 de 20» y puedo ir a la página 2.
- En la primera página «Anterior» está deshabilitado; en la última, «Siguiente».
- Cuando pulso un encabezado ordenable, entonces alterna ascendente y descendente, y lo anuncia con `aria-sort`.

## Requisitos funcionales

| ID | Requisito |
|---|---|
| RF-02-01 | Proyecto generado con `react-rules` (React ≥ 19.3.1), proxy `/api` y lectura de `ProblemDetail`. |
| RF-02-02 | Identidad visual definida con tokens de Tailwind (`@theme`): color, tipografía y espaciado. |
| RF-02-03 | Layout con header, nav, main y footer, adaptable desde 375 px. |
| RF-02-04 | Mensajes flash de éxito y error en la parte superior, que sobreviven a la navegación. |
| RF-02-05 | Cada mensaje dura 5 segundos, se pausa con cursor o foco y se cierra con una X. |
| RF-02-06 | `ConfirmDialog` con Confirmar y Cancelar, estado en curso y error de la acción. |
| RF-02-07 | `FilterSidebar` a la izquierda, colapsable, con contador de filtros y estado recordado. |
| RF-02-08 | Tabla con orden por columna y paginación con tamaño de página, más estados cargando, vacío y error. |

## Requisitos no funcionales

| ID | Requisito |
|---|---|
| RNF-02-01 | Los mensajes se anuncian a lectores de pantalla (`role="status"`; `role="alert"` en errores) y la animación respeta `prefers-reduced-motion`. |
| RNF-02-02 | Las piezas de `components/ui/` no conocen clientes ni usuarios: reciben props y emiten callbacks. |
| RNF-02-03 | `README.md` y `CLAUDE.md` describen la base y sus piezas. |

## Fuera de alcance

- Modo oscuro.
- Tests automáticos: el stack no incluye una herramienta; se verifica con build, lint y navegador.
