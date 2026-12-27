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

export interface DashboardAbsentee {
  id: number;
  nik: string;
  name: string;
  department: string | null;
}

export interface DashboardView {
  /** The WIB day the numbers describe, `YYYY-MM-DD`. */
  date: string;
  /** Active employees (HRD excluded) expected to attend today. */
  totalActiveEmployees: number;
  /** Active employees with a clock-in today. */
  present: number;
  /** Active employees without a clock-in today. */
  notCheckedIn: number;
  /** Active employees with a clock-out today. */
  checkedOut: number;
  /** `present / totalActiveEmployees` as a whole percentage; 0 when nobody is active. */
  attendanceRate: number;
  absentees: DashboardAbsentee[];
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

  /**
   * Today's headline numbers for HRD, from real data. Only active employees
   * count; HRD accounts are not expected to attend, so they are excluded
   * from both the total and the absentees list.
   */
  async dashboard(now: Date = new Date()): Promise<DashboardView> {
    const date = wibDateKey(now);
    const [activeEmployees, records] = await Promise.all([
      this.attendances.listActiveEmployees(),
      this.attendances.forDay(dateKeyToWorkDate(date)),
    ]);

    const checkedIn = new Set<number>();
    const checkedOut = new Set<number>();

    for (const record of records) {
      if (record.type === 'IN') checkedIn.add(record.employee.id);
      else checkedOut.add(record.employee.id);
    }

    const present = activeEmployees.filter((employee) =>
      checkedIn.has(employee.id),
    ).length;
    const total = activeEmployees.length;

    return {
      date,
      totalActiveEmployees: total,
      present,
      notCheckedIn: total - present,
      // "Sudah pulang" is a subset of "hadir": a clock-out only counts for
      // someone who also clocked in today.
      checkedOut: activeEmployees.filter(
        (employee) => checkedIn.has(employee.id) && checkedOut.has(employee.id),
      ).length,
      attendanceRate: total === 0 ? 0 : Math.round((present / total) * 100),
      absentees: activeEmployees
        .filter((employee) => !checkedIn.has(employee.id))
        .map(({ id, nik, name, department }) => ({
          id,
          nik,
          name,
          department,
        })),
    };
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
