# Spec 06: Cierre

| | |
|---|---|
| Fase | F |
| Repo | `4-react` |
| Estado | Pendiente |
| Depende de | Specs 02 a 05 y [13](../../../3-spring-api/specs/13-roles/spec.md) |
| La necesitan | — |
| Constitución | [`../constitution.md`](../constitution.md) |

## Resumen

Revisar la aplicación completa, reducir su carga inicial y dejarla lista para Vercel.

## Historias de usuario

- **HU-06-1** Como persona que usa teclado o lector de pantalla quiero completar todas las tareas.
- **HU-06-2** Como usuario quiero que la aplicación abra rápido.
- **HU-06-3** Como responsable quiero publicar el frontend sin configurar CORS.

## Criterios de aceptación

**CA-06-1 Accesibilidad**
- Cuando recorro login, clientes, usuarios y roles solo con teclado, entonces puedo completar cada operación y siempre veo el foco.
- Lighthouse da al menos 95 en accesibilidad en esas pantallas.
- Con movimiento reducido activado, entonces no hay animaciones de desplazamiento.

**CA-06-2 Carga**
- Cuando abro el login, entonces no se descarga el código de usuarios ni de roles.

**CA-06-3 Vercel**
- Cuando abro directamente `/customers/3` en producción, entonces carga la aplicación y no un 404.
- Cuando la aplicación llama a `/api/*`, entonces llega al backend conservando cookies y CSRF.

## Requisitos funcionales

| ID | Requisito |
|---|---|
| RF-06-01 | Carga diferida de las páginas por ruta. |
| RF-06-02 | `vercel.json` con el rewrite de `/api/*` al backend y de las demás rutas a `index.html`. |

## Requisitos no funcionales

| ID | Requisito |
|---|---|
| RNF-06-01 | Contraste AA, teclado, foco visible y movimiento reducido en todas las pantallas. |
| RNF-06-02 | `README.md` completo: funciones, puesta en marcha y despliegue. |

## Fuera de alcance

- Desplegar: lo decide y lo hace el usuario.
- Facturas, dashboard y exportación: necesitan sus propias specs de frontend.

## Preguntas abiertas

- URL del backend en Render, necesaria para F-03.
