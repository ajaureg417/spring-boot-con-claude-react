// El navegador comparte este bloqueo entre todas las pestañas de la aplicación.
const LOCK_NAME = 'session'

/**
 * Ejecuta de a una las operaciones que cambian las cookies de la sesión (renovar y salir).
 * Dos renovaciones a la vez enviarían el mismo refresh token, y el backend lo toma como
 * un robo: cierra todas las sesiones del usuario.
 */
export async function withSessionLock<T>(task: () => Promise<T>): Promise<T> {
  // navigator.locks solo existe en HTTPS o localhost.
  if (!('locks' in navigator)) return task()
  return navigator.locks.request(LOCK_NAME, task)
}
