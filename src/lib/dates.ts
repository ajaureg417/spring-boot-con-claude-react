// La API envía las fechas sin zona horaria ('1990-05-20', '2026-03-01T09:30:00'). Se leen y se
// muestran en UTC para que el valor no cambie: new Date('1990-05-20') mostrado en hora local
// sería 19 de mayo en América.
const dateFormat = new Intl.DateTimeFormat('es', { dateStyle: 'long', timeZone: 'UTC' })
const shortDateFormat = new Intl.DateTimeFormat('es', { dateStyle: 'medium', timeZone: 'UTC' })
const dateTimeFormat = new Intl.DateTimeFormat('es', { dateStyle: 'long', timeStyle: 'short', timeZone: 'UTC' })

/** '1990-05-20' → '20 de mayo de 1990' */
export function formatDate(date: string): string {
  return dateFormat.format(new Date(`${date}T00:00:00Z`))
}

/** '1990-05-20' → '20 may 1990'. De una fecha con hora usa solo el día. */
export function formatShortDate(date: string): string {
  return shortDateFormat.format(new Date(`${date.slice(0, 10)}T00:00:00Z`))
}

/** '2026-03-01T09:30:00.123456' → '1 de marzo de 2026 a las 9:30'. Es la hora del servidor. */
export function formatDateTime(dateTime: string): string {
  return dateTimeFormat.format(new Date(`${dateTime}Z`))
}

/** La fecha de hoy del usuario en formato yyyy-MM-dd, comparable como texto con las de la API. */
export function todayIso(): string {
  const now = new Date()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${month}-${day}`
}

/** true si el rango empieza después de terminar. Un extremo sin fecha no limita. */
export function isRangeInverted(from: string | undefined, to: string | undefined): boolean {
  return from !== undefined && to !== undefined && from > to
}
