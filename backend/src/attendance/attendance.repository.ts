import { Injectable } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

export const ATTENDANCE_SELECT = {
  id: true,
  employeeId: true,
  workDate: true,
  type: true,
  submittedAt: true,
  photoPath: true,
} as const;

export type AttendanceRecord = Prisma.AttendanceGetPayload<{
  select: typeof ATTENDANCE_SELECT;
}>;

export interface CreateAttendanceData {
  employeeId: number;
  workDate: Date;
  type: 'IN' | 'OUT';
  submittedAt: Date;
  photoPath: string;
}

@Injectable()
export class AttendanceRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** Every attendance row of one employee for one day (at most IN + OUT). */
  forDay(employeeId: number, workDate: Date): Promise<AttendanceRecord[]> {
    return this.prisma.attendance.findMany({
      where: { employeeId, workDate },
      select: ATTENDANCE_SELECT,
    });
  }

  findByEmployeeAndType(
    employeeId: number,
    workDate: Date,
    type: 'IN' | 'OUT',
  ): Promise<AttendanceRecord | null> {
    return this.prisma.attendance.findUnique({
      where: {
        employeeId_workDate_type: { employeeId, workDate, type },
      },
      select: ATTENDANCE_SELECT,
    });
  }

  /** One employee's history, newest first, with an optional date window. */
  history(
    employeeId: number,
    range: { from?: Date; to?: Date },
  ): Promise<AttendanceRecord[]> {
    return this.prisma.attendance.findMany({
      where: {
        employeeId,
        workDate: {
          gte: range.from,
          lte: range.to,
        },
      },
      select: ATTENDANCE_SELECT,
      orderBy: [{ workDate: 'desc' }, { submittedAt: 'asc' }],
    });
  }

  findById(id: number): Promise<AttendanceRecord | null> {
    return this.prisma.attendance.findUnique({
      where: { id },
      select: ATTENDANCE_SELECT,
    });
  }

  create(data: CreateAttendanceData): Promise<AttendanceRecord> {
    return this.prisma.attendance.create({
      data,
      select: ATTENDANCE_SELECT,
    });
  }
}
