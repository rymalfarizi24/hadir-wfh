import { z } from 'zod';

/**
 * Attendance runs on WIB (Asia/Jakarta). Work dates are stored as UTC
 * midnight of the WIB calendar day, so a date key and a stored date always
 * mean the same day regardless of the server's timezone.
 */
export const WIB_TIME_ZONE = 'Asia/Jakarta';

const WIB_DATE_PARTS = new Intl.DateTimeFormat('en-CA', {
  timeZone: WIB_TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** `YYYY-MM-DD` of the WIB calendar day that contains `instant`. */
export function wibDateKey(instant: Date): string {
  const parts = WIB_DATE_PARTS.formatToParts(instant);
  const value = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? '';

  return `${value('year')}-${value('month')}-${value('day')}`;
}

/** The stored `work_date` for an instant: UTC midnight of its WIB day. */
export function workDateFromInstant(instant: Date): Date {
  return new Date(`${wibDateKey(instant)}T00:00:00.000Z`);
}

/** A stored `work_date` back to its `YYYY-MM-DD` key. */
export function workDateToKey(workDate: Date): string {
  return workDate.toISOString().slice(0, 10);
}

/** A `YYYY-MM-DD` key to the stored `work_date` value. */
export function dateKeyToWorkDate(key: string): Date {
  return new Date(`${key}T00:00:00.000Z`);
}

export const dateKeySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use YYYY-MM-DD');
