import { Injectable } from '@nestjs/common';
import { dateKeyToWorkDate, wibDateKey } from '../attendance/wib.js';
import { MonitoringRepository } from './monitoring.repository.js';
import type { MonitoringRecord } from './monitoring.repository.js';
import type { MonitoringQuery } from './monitoring.schemas.js';

/** One employee's IN/OUT for the day. */
export interface MonitoringRow {
  employeeId: number;
  nik: string;
  name: string;
  department: string | null;
  checkIn: AttendanceCell | null;
  checkOut: AttendanceCell | null;
}

export interface AttendanceCell {
  id: number;
  submittedAt: Date;
  photoUrl: string;
}

export interface MonitoringView {
  /** The WIB day being shown, `YYYY-MM-DD`. */
  date: string;
  rows: MonitoringRow[];
  summary: { employees: number; checkedIn: number; checkedOut: number };
}

@Injectable()
export class MonitoringService {
  constructor(private readonly attendances: MonitoringRepository) {}

  /**
   * One employee per row (IN/OUT side by side), so HRD reads a day at a
   * glance. With `employeeId` the result is that one employee, or empty when
   * they have no attendance that day.
   */
  async day(
    query: MonitoringQuery,
    now: Date = new Date(),
  ): Promise<MonitoringView> {
    const date = query.date ?? wibDateKey(now);
    const records = await this.attendances.forDay(
      dateKeyToWorkDate(date),
      query.employeeId,
    );

    return { date, ...this.group(records) };
  }

  private group(records: MonitoringRecord[]): Omit<MonitoringView, 'date'> {
    const byEmployee = new Map<number, MonitoringRow>();

    for (const record of records) {
      const { employee } = record;
      const row = byEmployee.get(employee.id) ?? {
        employeeId: employee.id,
        nik: employee.nik,
        name: employee.name,
        department: employee.department,
        checkIn: null,
        checkOut: null,
      };

      const cell: AttendanceCell = {
        id: record.id,
        submittedAt: record.submittedAt,
        photoUrl: `/api/attendances/${record.id}/photo`,
      };

      if (record.type === 'IN') row.checkIn = cell;
      else row.checkOut = cell;

      byEmployee.set(employee.id, row);
    }

    const rows = [...byEmployee.values()];

    return {
      rows,
      summary: {
        employees: rows.length,
        checkedIn: rows.filter((row) => row.checkIn).length,
        checkedOut: rows.filter((row) => row.checkOut).length,
      },
    };
  }
}
