---
name: sdd-next-task
description: Ejecuta las tareas de las especificaciones SDD (specs/) una a una en 4-react y 3-spring-api. Úsala siempre que el usuario diga "siguiente", "siguiente tarea", "continúa con las specs", "haz la D-03", "sigue con la fase C", pregunte qué tarea toca o en qué estado van las fases, o pida implementar algo que ya está descrito en specs/.
---

# Siguiente tarea SDD

Implementa **una sola tarea** de `specs/` y se detiene para que el usuario la revise.
El valor del método está en esa pausa: un error de diseño se corrige en una tarea,
no en una fase entera.

## 1. Elegir la tarea

1. Lee `specs/README.md`: orden de las fases, estado y carpeta de cada spec. La spec 13 está en `../3-spring-api/specs/13-roles/`.
2. Si el usuario nombró una tarea, es esa. Si no, la primera con `[ ]` en la primera fase sin terminar.
3. Comprueba que todo lo que figura en "Depende de" tenga `[x]`. Si falta algo, dilo y propón la tarea que lo desbloquea.
4. Si solo preguntó por el estado, responde con el avance y no implementes nada.

Di en una línea qué tarea vas a hacer.

## 2. Leer antes de escribir

- La `constitution.md` del repo de la tarea, y el `spec.md` y `plan.md` de la fase.
- Los criterios (`CA-…`) de los requisitos que figuran en "Cubre".
- En el frontend, la skill `react-rules`; si la tarea crea o rediseña una pantalla, también `frontend-design`. En el backend, `spring-boot-best-practices`.
- `git status` en el repo. Si hay cambios ajenos a la tarea, no los mezcles en el commit: avisa.

Si lo que encuentras contradice la spec (un campo, un código de error, un archivo que
ya no existe), corrige primero la spec y explícalo. Si cambia el alcance o lo que verá
el usuario, pregunta antes.

## 3. Implementar

- Trabaja en la rama de la fase (la indica `tasks.md`); créala desde `main` si no existe.
- Solo esta tarea. Lo que descubras fuera de ella se anota, no se arregla de paso.

## 4. Verificar

Ejecuta la "Verificación" completa y comprueba cada punto de "Hecho cuando".

- Necesita el backend en `:8080` y la base local. Antes de escribir datos, confirma que `DB_URL` del `.env` apunta a `localhost`; si apunta a Supabase, pide permiso.
- Si hace falta iniciar sesión, pide al usuario que lo haga en el navegador.
- Si algo falla o no se pudo comprobar, la tarea sigue en `[ ]` y lo dices con el detalle.

## 5. Cerrar

1. Marca `[x]` en `tasks.md`. Si hubo una decisión o desvío, agrega una línea "Nota:".
2. Actualiza el avance de la fase en `specs/README.md`.
3. Un commit local con el mensaje de la tarea. Si la tarea toca los dos repos, uno en cada uno. Sin push.
4. Resume qué se puede probar ahora, qué se verificó y cuál es la siguiente tarea.
5. **Detente.** No empieces la siguiente sin que lo pidan.

Si era la última de la fase, marca la spec como "Hecha" y pregunta si hace merge a
`main` y push.
