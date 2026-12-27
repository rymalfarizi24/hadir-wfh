import { Injectable } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

const MONITORING_SELECT = {
  id: true,
  workDate: true,
  type: true,
  submittedAt: true,
  employee: {
    select: {
      id: true,
      nik: true,
      name: true,
      department: true,
    },
  },
} as const;

export type MonitoringRecord = Prisma.AttendanceGetPayload<{
  select: typeof MONITORING_SELECT;
}>;

const ACTIVE_EMPLOYEE_SELECT = {
  id: true,
  nik: true,
  name: true,
  department: true,
} as const;

export type ActiveEmployee = Prisma.EmployeeGetPayload<{
  select: typeof ACTIVE_EMPLOYEE_SELECT;
}>;

@Injectable()
export class MonitoringRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** One day's attendance, optionally narrowed to one employee. */
  forDay(workDate: Date, employeeId?: number): Promise<MonitoringRecord[]> {
    return this.prisma.attendance.findMany({
      where: { workDate, employeeId },
      select: MONITORING_SELECT,
      orderBy: [{ employee: { name: 'asc' } }, { submittedAt: 'asc' }],
    });
  }

  /**
   * Everyone expected to attend: active employees, HRD excluded. Inactive
   * accounts and HRD are not counted in the dashboard's rate.
   */
  listActiveEmployees(): Promise<ActiveEmployee[]> {
    return this.prisma.employee.findMany({
      where: { role: 'EMPLOYEE', isActive: true },
      select: ACTIVE_EMPLOYEE_SELECT,
      orderBy: [{ name: 'asc' }, { nik: 'asc' }],
    });
  }
}
