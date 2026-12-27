import { Test } from '@nestjs/testing';
import { vi } from 'vitest';
import { MonitoringRepository } from './monitoring.repository.js';
import { MonitoringService } from './monitoring.service.js';

const morning = new Date('2026-12-27T02:00:00.000Z');
const evening = new Date('2026-12-27T10:00:00.000Z');

function record({
  id,
  type,
  employee,
  submittedAt = type === 'IN' ? morning : evening,
}: {
  id: number;
  type: 'IN' | 'OUT';
  employee: {
    id: number;
    nik: string;
    name: string;
    department: string | null;
  };
  submittedAt?: Date;
}) {
  return {
    id,
    workDate: new Date('2026-12-27T00:00:00.000Z'),
    type,
    submittedAt,
    employee,
  };
}

const budi = {
  id: 2,
  nik: 'EMP0001',
  name: 'Budi Santoso',
  department: 'Engineering',
};
const citra = { id: 3, nik: 'EMP0002', name: 'Citra Dewi', department: null };

describe('MonitoringService', () => {
  const repository = { forDay: vi.fn(), listActiveEmployees: vi.fn() };
  let service: MonitoringService;

  beforeEach(async () => {
    vi.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        MonitoringService,
        { provide: MonitoringRepository, useValue: repository },
      ],
    }).compile();
    service = moduleRef.get(MonitoringService);
  });

  it('defaults to today in WIB', async () => {
    repository.forDay.mockResolvedValue([]);

    // 17:30Z is already the next day in WIB.
    const view = await service.day({}, new Date('2026-12-27T17:30:00.000Z'));

    expect(view.date).toBe('2026-12-28');
    expect(repository.forDay).toHaveBeenCalledWith(
      new Date('2026-12-28T00:00:00.000Z'),
      undefined,
    );
  });

  it('pairs IN and OUT into one row per employee', async () => {
    repository.forDay.mockResolvedValue([
      record({ id: 10, type: 'IN', employee: budi }),
      record({ id: 11, type: 'OUT', employee: budi }),
      record({ id: 12, type: 'IN', employee: citra }),
    ]);

    const view = await service.day({ date: '2026-12-27' });

    expect(view.rows).toHaveLength(2);
    expect(view.rows[0]).toMatchObject({
      employeeId: budi.id,
      nik: budi.nik,
      checkIn: { id: 10, photoUrl: '/api/attendances/10/photo' },
      checkOut: { id: 11, photoUrl: '/api/attendances/11/photo' },
    });
    expect(view.rows[1]).toMatchObject({
      employeeId: citra.id,
      department: null,
      checkIn: { id: 12 },
      checkOut: null,
    });
  });

  it('summarizes the day', async () => {
    repository.forDay.mockResolvedValue([
      record({ id: 10, type: 'IN', employee: budi }),
      record({ id: 11, type: 'OUT', employee: budi }),
      record({ id: 12, type: 'IN', employee: citra }),
    ]);

    const view = await service.day({ date: '2026-12-27' });

    expect(view.summary).toEqual({
      employees: 2,
      checkedIn: 2,
      checkedOut: 1,
    });
  });

  it('filters to one employee when asked', async () => {
    repository.forDay.mockResolvedValue([]);

    await service.day({ date: '2026-12-27', employeeId: budi.id });

    expect(repository.forDay).toHaveBeenCalledWith(
      new Date('2026-12-27T00:00:00.000Z'),
      budi.id,
    );
  });

  it('returns an empty day with zeroed counters', async () => {
    repository.forDay.mockResolvedValue([]);

    const view = await service.day({ date: '2026-12-27' });

    expect(view.rows).toEqual([]);
    expect(view.summary).toEqual({
      employees: 0,
      checkedIn: 0,
      checkedOut: 0,
    });
  });

  describe('dashboard', () => {
    const dewi = {
      id: 4,
      nik: 'EMP0003',
      name: 'Dewi Lestari',
      department: null,
    };

    it('counts only active employees, from today in WIB', async () => {
      repository.listActiveEmployees.mockResolvedValue([budi, citra, dewi]);
      repository.forDay.mockResolvedValue([
        record({ id: 10, type: 'IN', employee: budi }),
        record({ id: 11, type: 'OUT', employee: budi }),
        record({ id: 12, type: 'IN', employee: citra }),
      ]);

      const view = await service.dashboard(morning);

      expect(repository.forDay).toHaveBeenCalledWith(
        new Date('2026-12-27T00:00:00.000Z'),
      );
      expect(view).toMatchObject({
        date: '2026-12-27',
        totalActiveEmployees: 3,
        present: 2,
        notCheckedIn: 1,
        checkedOut: 1,
        attendanceRate: 67,
      });
      expect(view.absentees).toEqual([
        { id: dewi.id, nik: dewi.nik, name: dewi.name, department: null },
      ]);
    });

    it('ignores attendance rows of employees who are not active', async () => {
      // Only budi is active; citra's IN (inactive) must not count.
      repository.listActiveEmployees.mockResolvedValue([budi]);
      repository.forDay.mockResolvedValue([
        record({ id: 10, type: 'IN', employee: budi }),
        record({ id: 12, type: 'IN', employee: citra }),
      ]);

      const view = await service.dashboard(morning);

      expect(view.present).toBe(1);
      expect(view.totalActiveEmployees).toBe(1);
      expect(view.attendanceRate).toBe(100);
      expect(view.absentees).toEqual([]);
    });

    it('counts a clock-out only for an active employee present today', async () => {
      repository.listActiveEmployees.mockResolvedValue([budi, citra]);
      // citra clocked out but not in: not "present" and not "checked out".
      repository.forDay.mockResolvedValue([
        record({ id: 10, type: 'IN', employee: budi }),
        record({ id: 13, type: 'OUT', employee: citra }),
      ]);

      const view = await service.dashboard(morning);

      expect(view.present).toBe(1);
      expect(view.checkedOut).toBe(0);
      expect(view.notCheckedIn).toBe(1);
      expect(view.absentees.map((employee) => employee.id)).toEqual([citra.id]);
    });

    it('uses the WIB day across midnight', async () => {
      repository.listActiveEmployees.mockResolvedValue([]);
      repository.forDay.mockResolvedValue([]);

      const view = await service.dashboard(
        new Date('2026-12-27T17:30:00.000Z'),
      );

      expect(view.date).toBe('2026-12-28');
      expect(repository.forDay).toHaveBeenCalledWith(
        new Date('2026-12-28T00:00:00.000Z'),
      );
    });

    it('reports 0% when no employee is active, without dividing by zero', async () => {
      repository.listActiveEmployees.mockResolvedValue([]);
      repository.forDay.mockResolvedValue([]);

      const view = await service.dashboard(morning);

      expect(view).toMatchObject({
        totalActiveEmployees: 0,
        present: 0,
        notCheckedIn: 0,
        checkedOut: 0,
        attendanceRate: 0,
        absentees: [],
      });
    });
  });
});
