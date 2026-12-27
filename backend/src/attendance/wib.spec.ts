import {
  wibDateKey,
  workDateFromInstant,
  workDateToKey,
  dateKeyToWorkDate,
} from './wib.js';

describe('WIB date helpers', () => {
  it('keeps 23:59:59 WIB on the same day', () => {
    // 16:59:59Z is 23:59:59 in Jakarta (UTC+7).
    const instant = new Date('2026-12-27T16:59:59.999Z');

    expect(wibDateKey(instant)).toBe('2026-12-27');
    expect(workDateToKey(workDateFromInstant(instant))).toBe('2026-12-27');
  });

  it('rolls to the next day at midnight WIB', () => {
    // 17:00:00Z is 00:00:00 the next day in Jakarta.
    const instant = new Date('2026-12-27T17:00:00.000Z');

    expect(wibDateKey(instant)).toBe('2026-12-28');
    expect(workDateToKey(workDateFromInstant(instant))).toBe('2026-12-28');
  });

  it('does not depend on the server timezone', () => {
    const original = process.env.TZ;
    process.env.TZ = 'America/New_York';

    try {
      expect(wibDateKey(new Date('2026-12-27T18:30:00.000Z'))).toBe(
        '2026-12-28',
      );
    } finally {
      process.env.TZ = original;
    }
  });

  it('converts a date key to UTC midnight and back', () => {
    const workDate = dateKeyToWorkDate('2026-03-01');

    expect(workDate.toISOString()).toBe('2026-03-01T00:00:00.000Z');
    expect(workDateToKey(workDate)).toBe('2026-03-01');
  });
});
