import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  NotFoundException,
  PayloadTooLargeException,
  UnsupportedMediaTypeException,
} from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { vi } from 'vitest';
import type { AuthUser } from '../auth/auth-user.js';
import { AttendanceRepository } from './attendance.repository.js';
import type { AttendanceRecord } from './attendance.repository.js';
import { AttendanceService } from './attendance.service.js';
import {
  PhotoStorageService,
  UnsupportedPhotoError,
} from './photo-storage.service.js';

const employee: AuthUser = {
  id: 2,
  nik: 'EMP0001',
  name: 'Budi',
  email: 'budi@hadirwfh.test',
  role: 'EMPLOYEE',
  isActive: true,
};

const hrd: AuthUser = { ...employee, id: 1, nik: 'HRD0001', role: 'HRD' };

const photo = { buffer: Buffer.from('fake'), size: 4 };

// 2026-12-27 09:00 WIB = 02:00Z
const morning = new Date('2026-12-27T02:00:00.000Z');

function record(overrides: Partial<AttendanceRecord> = {}): AttendanceRecord {
  return {
    id: 10,
    employeeId: employee.id,
    workDate: new Date('2026-12-27T00:00:00.000Z'),
    type: 'IN',
    submittedAt: morning,
    photoPath: 'abc.jpg',
    ...overrides,
  };
}

describe('AttendanceService', () => {
  const repository = {
    forDay: vi.fn(),
    findByEmployeeAndType: vi.fn(),
    history: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
  };
  const photos = {
    save: vi.fn(),
    remove: vi.fn(),
    pathOf: vi.fn(),
    contentTypeOf: vi.fn(),
  };
  let service: AttendanceService;

  beforeEach(async () => {
    vi.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        AttendanceService,
        { provide: AttendanceRepository, useValue: repository },
        { provide: PhotoStorageService, useValue: photos },
      ],
    }).compile();
    service = moduleRef.get(AttendanceService);
  });

  describe('submit', () => {
    it('saves the photo and records the server time for a first clock-in', async () => {
      repository.forDay.mockResolvedValue([]);
      photos.save.mockResolvedValue('new.png');
      repository.create.mockImplementation(async (data) =>
        record({ ...data, id: 11 }),
      );

      const result = await service.submit(employee, 'IN', photo, morning);

      expect(photos.save).toHaveBeenCalledWith(photo.buffer);
      expect(repository.create).toHaveBeenCalledWith({
        employeeId: employee.id,
        workDate: new Date('2026-12-27T00:00:00.000Z'),
        type: 'IN',
        submittedAt: morning,
        photoPath: 'new.png',
      });
      expect(result).toMatchObject({
        id: 11,
        workDate: '2026-12-27',
        type: 'IN',
      });
    });

    it('requires a photo, before touching the database', async () => {
      await expect(
        service.submit(employee, 'IN', undefined, morning),
      ).rejects.toBeInstanceOf(BadRequestException);
      expect(repository.forDay).not.toHaveBeenCalled();
    });

    it('refuses a photo over 5 MB', async () => {
      await expect(
        service.submit(
          employee,
          'IN',
          { buffer: Buffer.alloc(1), size: 5 * 1024 * 1024 + 1 },
          morning,
        ),
      ).rejects.toBeInstanceOf(PayloadTooLargeException);
    });

    it('refuses a second clock-in on the same WIB day', async () => {
      repository.forDay.mockResolvedValue([record({ type: 'IN' })]);

      await expect(
        service.submit(employee, 'IN', photo, morning),
      ).rejects.toBeInstanceOf(ConflictException);
      expect(photos.save).not.toHaveBeenCalled();
    });

    it('refuses a clock-out before clock-in', async () => {
      repository.forDay.mockResolvedValue([]);

      await expect(
        service.submit(employee, 'OUT', photo, morning),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it('allows clock-out after clock-in', async () => {
      repository.forDay.mockResolvedValue([record({ type: 'IN' })]);
      photos.save.mockResolvedValue('out.png');
      repository.create.mockImplementation(async (data) =>
        record({ ...data, id: 12, type: 'OUT' }),
      );

      const result = await service.submit(employee, 'OUT', photo, morning);

      expect(result.type).toBe('OUT');
    });

    it('refuses a second clock-out', async () => {
      repository.forDay.mockResolvedValue([
        record({ type: 'IN' }),
        record({ type: 'OUT', id: 12 }),
      ]);

      await expect(
        service.submit(employee, 'OUT', photo, morning),
      ).rejects.toBeInstanceOf(ConflictException);
    });

    it('treats 17:00Z as the next WIB day', async () => {
      // Only the 27th has an IN; the 28th starts empty.
      repository.forDay.mockImplementation(
        async (_id: number, workDate: Date) =>
          workDate.toISOString().startsWith('2026-12-27')
            ? [record({ type: 'IN' })]
            : [],
      );
      photos.save.mockResolvedValue('new.png');
      repository.create.mockImplementation(async (data) =>
        record({ ...data, id: 13 }),
      );

      // 17:00Z = 00:00 WIB on the 28th, a new day despite IN on the 27th.
      const nextDay = new Date('2026-12-27T17:00:00.000Z');
      await service.submit(employee, 'IN', photo, nextDay);

      expect(repository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          workDate: new Date('2026-12-28T00:00:00.000Z'),
        }),
      );
    });

    it('maps an unsupported photo to 415 and deletes nothing', async () => {
      repository.forDay.mockResolvedValue([]);
      photos.save.mockRejectedValue(new UnsupportedPhotoError());

      await expect(
        service.submit(employee, 'IN', photo, morning),
      ).rejects.toBeInstanceOf(UnsupportedMediaTypeException);
      expect(repository.create).not.toHaveBeenCalled();
    });

    it('removes the saved file when the insert loses a race (P2002 -> 409)', async () => {
      repository.forDay.mockResolvedValue([]);
      photos.save.mockResolvedValue('raced.png');
      repository.create.mockRejectedValue({ code: 'P2002' });

      await expect(
        service.submit(employee, 'IN', photo, morning),
      ).rejects.toBeInstanceOf(ConflictException);
      expect(photos.remove).toHaveBeenCalledWith('raced.png');
    });

    it('removes the saved file when the insert fails for another reason', async () => {
      repository.forDay.mockResolvedValue([]);
      photos.save.mockResolvedValue('orphan.png');
      const outage = new Error('db down');
      repository.create.mockRejectedValue(outage);

      await expect(service.submit(employee, 'IN', photo, morning)).rejects.toBe(
        outage,
      );
      expect(photos.remove).toHaveBeenCalledWith('orphan.png');
    });
  });

  describe('history', () => {
    it('returns rows with the date key and photo URL', async () => {
      repository.history.mockResolvedValue([
        record({ type: 'OUT', id: 12 }),
        record({ type: 'IN' }),
      ]);

      const rows = await service.history(employee, {});

      expect(rows).toEqual([
        expect.objectContaining({
          id: 12,
          workDate: '2026-12-27',
          type: 'OUT',
          photoUrl: '/api/attendances/12/photo',
        }),
        expect.objectContaining({
          id: 10,
          photoUrl: '/api/attendances/10/photo',
        }),
      ]);
    });

    it('translates from/to keys into work dates', async () => {
      repository.history.mockResolvedValue([]);

      await service.history(employee, { from: '2026-12-01', to: '2026-12-31' });

      expect(repository.history).toHaveBeenCalledWith(employee.id, {
        from: new Date('2026-12-01T00:00:00.000Z'),
        to: new Date('2026-12-31T00:00:00.000Z'),
      });
    });

    it('rejects from after to', async () => {
      await expect(
        service.history(employee, { from: '2026-12-31', to: '2026-12-01' }),
      ).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('today', () => {
    it('returns both halves of the day', async () => {
      repository.forDay.mockResolvedValue([
        record({ type: 'IN' }),
        record({ type: 'OUT', id: 12 }),
      ]);

      const today = await service.today(employee, morning);

      expect(today).toMatchObject({
        workDate: '2026-12-27',
        checkIn: { type: 'IN' },
        checkOut: { type: 'OUT' },
      });
    });

    it('returns nulls before any attendance', async () => {
      repository.forDay.mockResolvedValue([]);

      await expect(service.today(employee, morning)).resolves.toMatchObject({
        checkIn: null,
        checkOut: null,
      });
    });
  });

  describe('photo', () => {
    it('lets the owner read their photo', async () => {
      repository.findById.mockResolvedValue(
        record({ employeeId: employee.id }),
      );
      photos.pathOf.mockReturnValue('/tmp/abc.jpg');
      photos.contentTypeOf.mockReturnValue('image/jpeg');

      await expect(service.photo(10, employee)).resolves.toEqual({
        path: '/tmp/abc.jpg',
        contentType: 'image/jpeg',
      });
    });

    it('lets HRD read any photo', async () => {
      repository.findById.mockResolvedValue(
        record({ employeeId: employee.id }),
      );

      await expect(service.photo(10, hrd)).resolves.toBeDefined();
    });

    it('refuses another employee', async () => {
      repository.findById.mockResolvedValue(record({ employeeId: 99 }));

      await expect(service.photo(10, employee)).rejects.toBeInstanceOf(
        ForbiddenException,
      );
    });

    it('answers 404 for a missing attendance', async () => {
      repository.findById.mockResolvedValue(null);

      await expect(service.photo(999, employee)).rejects.toBeInstanceOf(
        NotFoundException,
      );
    });
  });
});
