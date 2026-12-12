# Tareas: Spec 06 (Fase F)

Se ejecutan **una a una** con la skill `sdd-next-task`. Definición de "hecho" en la
[constitución](../constitution.md#5-calidad-definición-de-hecho). Rama `feature/cierre`.

- [x] **F-01** Revisión de accesibilidad y móvil
  - Depende de: M-09
  - Cubre: RNF-06-01
  - Archivos: los que la revisión señale en `src/components/` y `src/pages/`
  - Hecho cuando: se cumple CA-06-1
  - Verificación: `npm run build && npm run lint`; recorrido con teclado; Lighthouse; 375 px
  - Commit: "Corrige la accesibilidad de las pantallas"
  - Nota: Lighthouse da 100 en 12 pantallas. No se probó con un lector de pantalla real.

- [x] **F-02** Carga diferida de páginas
  - Depende de: F-01
  - Cubre: RF-06-01
  - Archivos: `src/App.tsx`, `vite.config.ts`, `src/pages/RouteErrorPage.tsx`
  - Hecho cuando: se cumple CA-06-2
  - Verificación: `npm run build && npm run lint`; tamaño del build antes y después; red del navegador en el login
  - Commit: "Carga cada página solo cuando se necesita"
  - Nota: de un archivo de 557 kB a 193 kB de aplicación y 319 kB de React y el router, que van aparte para conservarse en caché. La primera descarga baja poco (de 171 a 160 kB comprimidos): casi todo son librerías.

- [ ] **F-03** Configuración de Vercel
  - Depende de: F-02
  - Cubre: RF-06-02
  - Archivos: `vercel.json`
  - Hecho cuando: las dos reglas están en orden y con la URL confirmada por el usuario
  - Verificación: validar el archivo con su esquema; CA-06-3 se comprueba cuando el usuario despliegue, y hasta entonces se informa como no verificado
  - Commit: "Agrega la configuración de Vercel"
  - Nota: sigue abierta. El archivo está listo y válido, pero con una dirección `.invalid` hasta que el usuario confirme la URL de su backend. `cartera-api.onrender.com`, la prevista en la spec 09, no respondió y no consta que sea de este proyecto.

- [x] **F-04** README final y cierre
  - Depende de: F-03
  - Cubre: RNF-06-02
  - Archivos: `README.md`, `CLAUDE.md`, `specs/06-cierre/spec.md` (estado), `specs/README.md`
  - Hecho cuando: alguien nuevo puede levantar el proyecto siguiendo solo el README
  - Verificación: seguir el README en una copia limpia; `npm run build && npm run lint`
  - Commit: "Completa la documentación del frontend"
  - Nota: se hizo sin esperar a F-03, que depende de un dato del usuario.
  - Al cerrar: preguntar al usuario si hace merge de `feature/cierre` a `main` y push
