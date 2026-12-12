# Constitución del frontend (`4-react`)

Reglas que no se negocian en ninguna especificación ni tarea del frontend. Las specs
y tareas las **citan**; no las repiten. Si una tarea necesita romper una regla, se
cambia primero esta constitución (con su motivo) y se dice explícitamente.

Fuentes: [`CLAUDE.md`](../CLAUDE.md), la skill
[`react-rules`](../.claude/skills/react-rules/SKILL.md) (código), la skill global
`frontend-design` (aspecto) y el contrato de la API en
[`3-spring-api/README.md`](../../3-spring-api/README.md).

## 1. Stack

- El de `CLAUDE.md`: React ≥ 19.3.1, TypeScript strict, Vite, Tailwind CSS 4, React Router, TanStack Query, Zustand, Zod 4, React Hook Form y oxlint.
- Una dependencia nueva se justifica en el `plan.md` de la spec antes de instalarla. Sin librerías de componentes de UI.

## 2. Arquitectura

- Capas, estado y effects según `react-rules`. Antes de escribir un `useEffect` se lee [`rules-of-react.md`](../.claude/skills/react-rules/references/rules-of-react.md); antes de crear un recurso, [`patterns.md`](../.claude/skills/react-rules/references/patterns.md).
- Toda llamada a la API pasa por `src/lib/http.ts` y valida la respuesta con Zod.
- Página, orden y filtros de un listado viven en la URL.
- Si la API no ofrece lo que la pantalla necesita, se avisa y se especifica el cambio en el backend; no se simula en el frontend.

## 3. Interfaz

- Textos en español; identificadores de código en inglés.
- Todo alta, edición o eliminación termina con un mensaje flash.
- Nunca `alert()`, `confirm()` ni `prompt()`: toda eliminación usa `ConfirmDialog`.
- Cada pantalla con datos cubre cuatro estados: cargando, error, vacío y con datos.
- Se usa completa con teclado, con foco visible, contraste AA y desde 375 px de ancho.

## 4. Seguridad y privacidad

- Los tokens viven en cookies `HttpOnly`: el frontend no los lee ni los guarda. Nada de contraseñas o datos de clientes en `localStorage`.
- Ocultar un botón es comodidad, no seguridad: el backend decide siempre, y sus 401, 403 y 409 se muestran con su mensaje.
- El código y los commits son públicos: sin correos reales, contraseñas, tokens ni datos personales. Los ejemplos usan datos ficticios.

## 5. Calidad (definición de "hecho")

Una tarea solo se marca como hecha cuando:

1. `npm run build` y `npm run lint` pasan sin errores ni avisos. Única excepción, hasta la tarea F-02: el aviso de Vite por un archivo de más de 500 kB, que se resuelve ahí con la carga diferida de páginas.
2. Se cumplen su "Hecho cuando" y su "Verificación". Si toca la interfaz, se prueba en el navegador en escritorio y en 375 px, sin errores inesperados en la consola.
3. Si una parte no se pudo verificar, se dice; no se marca como hecha.
4. Si cambia algo que documentan `README.md` o `CLAUDE.md`, quedan actualizados en la última tarea de la fase.

Las pruebas que crean, editan o eliminan datos se hacen contra la base **local**.
Quien usa la aplicación inicia sesión; Claude no escribe contraseñas reales.

## 6. Git

- Una rama por fase, creada desde `main`, con el nombre que indica su `tasks.md`.
- Un commit local por tarea, en español e imperativo, con el trailer `Co-Authored-By`.
- Sin push ni merge a `main` sin el OK explícito del usuario al cerrar la fase.
