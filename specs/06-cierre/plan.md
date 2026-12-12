# Plan técnico: Spec 06

Cómo se implementa [`spec.md`](spec.md) respetando la [constitución](../constitution.md).

## Decisiones

| Decisión | Motivo |
|---|---|
| `lazy` de las rutas de React Router | Divide el código por página sin `Suspense` en cada componente. |
| El login y el layout no son diferidos | Son lo primero que se ve. |
| La regla de `/api/*` va antes que la general en `vercel.json` | Vercel aplica la primera que coincide. |
| Mismo origen mediante rewrite | Las cookies son `SameSite=Strict` y el backend no tiene CORS, a propósito. |

## Riesgos

- La URL de Render queda pública en `vercel.json`. No es un secreto, pero se confirma con el usuario.
- El plan gratis de Render se duerme: la primera petición puede tardar. La pantalla de carga debe soportarlo.
- La migración de la spec 13 debe aplicarse en Supabase antes de desplegar ese backend.
