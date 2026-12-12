import { APP_NAME } from '../../lib/config.ts'

/** Título de la pestaña del navegador. React lo lleva al <head>; cada página pone el suyo. */
export function PageTitle({ children }: { children: string }) {
  return <title>{`${children} · ${APP_NAME}`}</title>
}
