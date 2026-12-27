import { Injectable } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

/** What the API returns for an employee: no password hash, ever. */
const EMPLOYEE_SELECT = {
  id: true,
  nik: true,
  name: true,
  email: true,
  role: true,
  department: true,
  position: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
} as const;

export type EmployeeRecord = Prisma.EmployeeGetPayload<{
  select: typeof EMPLOYEE_SELECT;
}>;

export interface CreateEmployeeData {
  nik: string;
  name: string;
  email: string;
  passwordHash: string;
  department?: string;
  position?: string;
}

export interface UpdateEmployeeData {
  nik?: string;
  name?: string;
  email?: string;
  passwordHash?: string;
  department?: string | null;
  position?: string | null;
  isActive?: boolean;
}

@Injectable()
export class EmployeeRepository {
  constructor(private readonly prisma: PrismaService) {}

  findMany(search?: string): Promise<EmployeeRecord[]> {
    return this.prisma.employee.findMany({
      where: search
        ? {
            OR: [{ name: { contains: search } }, { nik: { contains: search } }],
          }
        : undefined,
      select: EMPLOYEE_SELECT,
      orderBy: [{ name: 'asc' }, { nik: 'asc' }],
    });
  }

  findById(id: number): Promise<EmployeeRecord | null> {
    return this.prisma.employee.findUnique({
      where: { id },
      select: EMPLOYEE_SELECT,
    });
  }

  findActiveHrds(): Promise<EmployeeRecord[]> {
    return this.prisma.employee.findMany({
      where: { role: 'HRD', isActive: true },
      select: EMPLOYEE_SELECT,
    });
  }

  create(data: CreateEmployeeData): Promise<EmployeeRecord> {
    return this.prisma.employee.create({
      data: { ...data, role: 'EMPLOYEE' },
      select: EMPLOYEE_SELECT,
    });
  }

  update(id: number, data: UpdateEmployeeData): Promise<EmployeeRecord> {
    return this.prisma.employee.update({
      where: { id },
      data,
      select: EMPLOYEE_SELECT,
    });
  }
}
