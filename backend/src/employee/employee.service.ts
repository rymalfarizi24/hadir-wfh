import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import type { EmployeeRecord } from './employee.repository.js';
import { EmployeeRepository } from './employee.repository.js';
import type {
  CreateEmployeeInput,
  UpdateEmployeeInput,
} from './employee.schemas.js';

interface UniqueViolation {
  code: 'P2002';
  meta?: {
    target?: unknown;
    driverAdapterError?: {
      cause?: { constraint?: { index?: unknown } };
    };
  };
}

/**
 * Prisma's unique-constraint violation, recognized by code so the service
 * does not need to load the Prisma runtime just for an error class.
 */
function isUniqueViolation(error: unknown): error is UniqueViolation {
  return (
    typeof error === 'object' &&
    error !== null &&
    (error as { code?: unknown }).code === 'P2002'
  );
}

/** The unique index that was violated, as reported by the query engine or the driver adapter. */
function violatedIndex(error: UniqueViolation): string {
  const target = error.meta?.target;
  const index = error.meta?.driverAdapterError?.cause?.constraint?.index;
  const raw = Array.isArray(target)
    ? target.join(',')
    : typeof target === 'string'
      ? target
      : typeof index === 'string'
        ? index
        : '';
  return raw.toLowerCase();
}

/** Turns a duplicate NIK/email into a 409 that names the field. */
function toConflict(error: UniqueViolation): never {
  const field = violatedIndex(error).includes('nik') ? 'NIK' : 'email';
  throw new ConflictException(`${field} is already in use`);
}

/** Empty strings mean "not set", so the database stores NULL, not ''. */
function optionalText(value: string | undefined): string | null | undefined {
  if (value === undefined) return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

@Injectable()
export class EmployeeService {
  constructor(
    private readonly employees: EmployeeRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  list(search?: string): Promise<EmployeeRecord[]> {
    return this.employees.findMany(search?.length ? search : undefined);
  }

  async get(id: number): Promise<EmployeeRecord> {
    const employee = await this.employees.findById(id);

    if (!employee) throw new NotFoundException('Employee not found');

    return employee;
  }

  async create(input: CreateEmployeeInput): Promise<EmployeeRecord> {
    try {
      return await this.employees.create({
        nik: input.nik,
        name: input.name,
        email: input.email,
        passwordHash: await this.passwordHasher.hash(input.password),
        department: input.department,
        position: input.position,
      });
    } catch (error) {
      if (isUniqueViolation(error)) toConflict(error);
      throw error;
    }
  }

  async update(
    id: number,
    input: UpdateEmployeeInput,
  ): Promise<EmployeeRecord> {
    const target = await this.get(id);

    if (input.isActive === false && target.isActive) {
      await this.assertAnotherActiveHrd(target);
    }

    try {
      return await this.employees.update(id, {
        nik: input.nik,
        name: input.name,
        email: input.email,
        department: optionalText(input.department),
        position: optionalText(input.position),
        isActive: input.isActive,
        passwordHash: input.password
          ? await this.passwordHasher.hash(input.password)
          : undefined,
      });
    } catch (error) {
      if (isUniqueViolation(error)) toConflict(error);
      throw error;
    }
  }

  /**
   * Deactivating the last active HRD would lock HRD out of the app for good.
   * Employees are only deactivated, never deleted; attendance history stays.
   */
  private async assertAnotherActiveHrd(target: EmployeeRecord): Promise<void> {
    if (target.role !== 'HRD') return;

    const activeHrds = await this.employees.findActiveHrds();

    if (activeHrds.filter((hrd) => hrd.id !== target.id).length === 0) {
      throw new BadRequestException(
        'At least one active HRD account must remain',
      );
    }
  }
}
