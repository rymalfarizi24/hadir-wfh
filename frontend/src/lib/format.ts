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

/** Today's date in WIB, spelled out ("Jumat, 27 Desember 2026"). */
export function formatTodayWib(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: WIB_TIME_ZONE,
  }).format(date)
}

/** Greeting for the WIB hour of the moment: pagi, siang, sore, or malam. */
export function wibGreeting(date: Date = new Date()): string {
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      hour12: false,
      timeZone: WIB_TIME_ZONE,
    }).format(date),
  )

  if (hour < 11) return 'Selamat pagi'
  if (hour < 15) return 'Selamat siang'
  if (hour < 18) return 'Selamat sore'
  return 'Selamat malam'
}

/** The WIB clock time with seconds, for the header clock. */
export function formatWibClock(date: Date): string {
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
    timeZone: WIB_TIME_ZONE,
  }).format(date)
}
