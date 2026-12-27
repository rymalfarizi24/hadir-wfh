export const WIB_TIME_ZONE = 'Asia/Jakarta'

/** Today's `YYYY-MM-DD` in WIB, for a date input's default. */
export function wibToday(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: WIB_TIME_ZONE,
  }).format(new Date())
}

/** A `YYYY-MM-DD` key as a readable Indonesian date (no timezone shift). */
export function formatDateKey(key: string, style: 'long' | 'short' = 'long'): string {
  if (!key) return ''

  return new Intl.DateTimeFormat('id-ID',
    style === 'long'
      ? { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }
      : { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' },
  ).format(new Date(`${key}T00:00:00.000Z`))
}

/** An ISO instant as the WIB clock time. */
export function formatWibTime(iso: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: WIB_TIME_ZONE,
  }).format(new Date(iso))
}
