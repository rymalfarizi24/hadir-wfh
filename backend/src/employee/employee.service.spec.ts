import { BadRequestException, ConflictException } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { Test } from '@nestjs/testing';
import { vi } from 'vitest';
import type { EmployeeRecord } from './employee.repository.js';
import { EmployeeRepository } from './employee.repository.js';
import { EmployeeService } from './employee.service.js';

const employee: EmployeeRecord = {
  id: 1,
  nik: 'EMP0001',
  name: 'Budi Santoso',
  email: 'budi@hadirwfh.test',
  role: 'EMPLOYEE',
  department: 'Engineering',
  position: 'Software Engineer',
  isActive: true,
  createdAt: new Date('2026-01-01T00:00:00Z'),
  updatedAt: new Date('2026-01-01T00:00:00Z'),
};

const hrd: EmployeeRecord = {
  ...employee,
  id: 9,
  nik: 'HRD0001',
  name: 'Sari Admin',
  email: 'hrd@hadirwfh.test',
  role: 'HRD',
};

const uniqueViolation = {
  code: 'P2002',
  meta: { target: ['nik'] },
};

describe('EmployeeService', () => {
  const hasher = new PasswordHasher({ logN: 10 });
  const repository = {
    findMany: vi.fn(),
    findById: vi.fn(),
    findActiveHrds: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  };
  let service: EmployeeService;

  beforeEach(async () => {
    vi.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        EmployeeService,
        { provide: EmployeeRepository, useValue: repository },
        { provide: PasswordHasher, useValue: hasher },
      ],
    }).compile();
    service = moduleRef.get(EmployeeService);
  });

  describe('create', () => {
    it('hashes the password and never sends it back', async () => {
      repository.create.mockImplementation(
        async (data: { passwordHash: string }) => {
          expect(data.passwordHash).toMatch(/^\$scrypt\$/);
          expect(data.passwordHash).not.toBe('Password123');
          return employee;
        },
      );

      const created = await service.create({
        nik: 'EMP0001',
        name: 'Budi Santoso',
        email: 'budi@hadirwfh.test',
        password: 'Password123',
      });

      expect(created).not.toHaveProperty('passwordHash');
    });

    it('maps a duplicate NIK to 409 naming NIK', async () => {
      repository.create.mockRejectedValue(uniqueViolation);

      const error = await service
        .create({
          nik: 'EMP0001',
          name: 'Budi',
          email: 'budi2@hadirwfh.test',
          password: 'Password123',
        })
        .catch((caught: unknown) => caught);

      expect(error).toBeInstanceOf(ConflictException);
      expect((error as ConflictException).message).toBe(
        'NIK is already in use',
      );
    });

    it('maps a duplicate email to 409 naming email', async () => {
      repository.create.mockRejectedValue({
        code: 'P2002',
        meta: { target: ['email'] },
      });

      await expect(
        service.create({
          nik: 'EMP0002',
          name: 'Budi',
          email: 'budi@hadirwfh.test',
          password: 'Password123',
        }),
      ).rejects.toThrow('email is already in use');
    });

    it('lets other database errors through unchanged', async () => {
      const outage = new Error('connection lost');
      repository.create.mockRejectedValue(outage);

      await expect(
        service.create({
          nik: 'EMP0003',
          name: 'Budi',
          email: 'budi3@hadirwfh.test',
          password: 'Password123',
        }),
      ).rejects.toBe(outage);
    });
  });

  describe('update', () => {
    it('answers 404 for an unknown employee', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.update(404, { name: 'X' })).rejects.toThrow(
        /not found/i,
      );
      expect(repository.update).not.toHaveBeenCalled();
    });

    it('stores empty department/position as NULL', async () => {
      repository.findById.mockResolvedValue(employee);
      repository.update.mockResolvedValue(employee);

      await service.update(employee.id, { department: '', position: '  ' });

      expect(repository.update).toHaveBeenCalledWith(
        employee.id,
        expect.objectContaining({ department: null, position: null }),
      );
    });

    it('hashes a new password on reset', async () => {
      repository.findById.mockResolvedValue(employee);
      repository.update.mockImplementation(
        async (_id: number, data: { passwordHash?: string }) => {
          expect(data.passwordHash).toMatch(/^\$scrypt\$/);
          return employee;
        },
      );

      await service.update(employee.id, { password: 'NewPassword123' });
    });

    it('deactivates an employee (no delete endpoint exists)', async () => {
      repository.findById.mockResolvedValue(employee);
      repository.update.mockResolvedValue({ ...employee, isActive: false });

      const updated = await service.update(employee.id, { isActive: false });

      expect(updated.isActive).toBe(false);
      expect(repository.update).toHaveBeenCalledWith(
        employee.id,
        expect.objectContaining({ isActive: false }),
      );
    });

    it('refuses to deactivate the last active HRD', async () => {
      repository.findById.mockResolvedValue(hrd);
      repository.findActiveHrds.mockResolvedValue([hrd]);

      await expect(service.update(hrd.id, { isActive: false })).rejects.toThrow(
        BadRequestException,
      );
      expect(repository.update).not.toHaveBeenCalled();
    });

    it('allows deactivating an HRD while another active HRD remains', async () => {
      const otherHrd = { ...hrd, id: 10, nik: 'HRD0002' };
      repository.findById.mockResolvedValue(hrd);
      repository.findActiveHrds.mockResolvedValue([hrd, otherHrd]);
      repository.update.mockResolvedValue({ ...hrd, isActive: false });

      await service.update(hrd.id, { isActive: false });

      expect(repository.update).toHaveBeenCalled();
    });
  });

  it('list passes the search term to the repository', async () => {
    repository.findMany.mockResolvedValue([employee]);

    await service.list('budi');

    expect(repository.findMany).toHaveBeenCalledWith('budi');
  });

  it('list with an empty search lists everyone', async () => {
    repository.findMany.mockResolvedValue([employee]);

    await service.list('  '.trim());

    expect(repository.findMany).toHaveBeenCalledWith(undefined);
  });
});
