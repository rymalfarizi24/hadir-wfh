import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PasswordHasher } from '@nestjs/authentication';
import { Test } from '@nestjs/testing';
import { ThrottlerGuard } from '@nestjs/throttler';
import request from 'supertest';
import { configureApp } from '../src/app.setup.js';
import { wibDateKey } from '../src/attendance/wib.js';
import type { MonitoringView } from '../src/monitoring/monitoring.service.js';

const testDatabaseUrl = new URL(
  process.env.DATABASE_URL ?? 'mysql://root:@localhost:3306/hadirwfh',
);
testDatabaseUrl.pathname = '/hadirwfh_e2e';

process.env.DATABASE_URL = testDatabaseUrl.toString();
process.env.JWT_SECRET ??= 'e2e-secret-that-is-at-least-32-bytes-long';
process.env.NODE_ENV = 'test';

const hasher = new PasswordHasher({ logN: 10 });
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

describe('Monitoring (e2e)', () => {
  let app: INestApplication;
  let prisma: import('../src/prisma/prisma.service.js').PrismaService;
  let hrdCookie: string;
  let employeeCookie: string;
  let checkedInId: number;
  let absentId: number;
  let attendanceId: number;
  const unique = () => `${Date.now()}${Math.floor(Math.random() * 10_000)}`;
  const today = wibDateKey(new Date());

  beforeAll(async () => {
    const { AppModule } = await import('../src/app.module.js');
    const { PrismaService } = await import('../src/prisma/prisma.service.js');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PasswordHasher)
      .useValue(hasher)
      .overrideGuard(ThrottlerGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleRef.createNestApplication();
    configureApp(app, app.get(ConfigService));
    await app.init();
    prisma = app.get(PrismaService);

    const suffix = unique();
    const passwordHash = await hasher.hash('Password123');
    const hrd = await prisma.employee.create({
      data: {
        nik: `MHRD${suffix}`,
        name: 'Monitoring HRD',
        email: `mhrd-${suffix}@e2e-mon.test`,
        passwordHash,
        role: 'HRD',
      },
    });
    const checkedIn = await prisma.employee.create({
      data: {
        nik: `MIN${suffix}`,
        name: `Aaa Present ${suffix}`,
        email: `present-${suffix}@e2e-mon.test`,
        passwordHash,
        department: 'Operations',
      },
    });
    const absent = await prisma.employee.create({
      data: {
        nik: `MABS${suffix}`,
        name: `Zzz Absent ${suffix}`,
        email: `absent-${suffix}@e2e-mon.test`,
        passwordHash,
      },
    });
    checkedInId = checkedIn.id;
    absentId = absent.id;

    // One clock-in today, straight through the real route.
    employeeCookie = await signIn(checkedIn.email);
    hrdCookie = await signIn(hrd.email);
    const created = await request(app.getHttpServer())
      .post('/api/attendances')
      .set('Cookie', employeeCookie)
      .field('type', 'IN')
      .attach('photo', PNG, { filename: 'p.png', contentType: 'image/png' })
      .expect(201);
    attendanceId = created.body.id as number;
  });

  afterAll(async () => {
    if (prisma) {
      await prisma.attendance.deleteMany({
        where: { employee: { email: { endsWith: '@e2e-mon.test' } } },
      });
      await prisma.employee.deleteMany({
        where: { email: { endsWith: '@e2e-mon.test' } },
      });
    }
    await app?.close();
  });

  async function signIn(email: string): Promise<string> {
    const response = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email, password: 'Password123' })
      .expect(200);
    const cookie = response.headers['set-cookie']?.[0];
    if (!cookie) throw new Error('login set no cookie');
    return cookie.split(';')[0];
  }

  it('requires a signed-in user', async () => {
    await request(app.getHttpServer())
      .get('/api/monitoring/attendances')
      .expect(401);
  });

  it('refuses an employee (403)', async () => {
    await request(app.getHttpServer())
      .get('/api/monitoring/attendances')
      .set('Cookie', employeeCookie)
      .expect(403);
  });

  it('lists today for HRD by default, pairing IN and OUT', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/monitoring/attendances')
      .set('Cookie', hrdCookie)
      .expect(200);

    const view = response.body as MonitoringView;
    expect(view.date).toBe(today);

    const row = view.rows.find((item) => item.employeeId === checkedInId);
    expect(row).toMatchObject({
      employeeId: checkedInId,
      department: 'Operations',
      checkIn: {
        id: attendanceId,
        photoUrl: `/api/attendances/${attendanceId}/photo`,
      },
      checkOut: null,
    });
    expect(view.summary).toMatchObject({ checkedIn: expect.any(Number) });
  });

  it('shows an all-zero day for a date with no attendance', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/monitoring/attendances?date=1999-01-01')
      .set('Cookie', hrdCookie)
      .expect(200);

    expect(response.body).toEqual({
      date: '1999-01-01',
      rows: [],
      summary: { employees: 0, checkedIn: 0, checkedOut: 0 },
    });
  });

  it('filters by employee, including one with no attendance that day', async () => {
    const present = await request(app.getHttpServer())
      .get(`/api/monitoring/attendances?employeeId=${checkedInId}`)
      .set('Cookie', hrdCookie)
      .expect(200);
    expect((present.body as MonitoringView).rows).toHaveLength(1);

    const absent = await request(app.getHttpServer())
      .get(`/api/monitoring/attendances?employeeId=${absentId}`)
      .set('Cookie', hrdCookie)
      .expect(200);
    expect((absent.body as MonitoringView).rows).toEqual([]);
  });

  it('rejects a malformed date', async () => {
    await request(app.getHttpServer())
      .get('/api/monitoring/attendances?date=27-12-2026')
      .set('Cookie', hrdCookie)
      .expect(400);
  });

  it('HRD opens the photo from monitoring', async () => {
    const response = await request(app.getHttpServer())
      .get(`/api/attendances/${attendanceId}/photo`)
      .set('Cookie', hrdCookie)
      .expect(200);

    expect(response.headers['content-type']).toBe('image/png');
  });

  it('offers no route to change or delete attendance', async () => {
    await request(app.getHttpServer())
      .delete(`/api/monitoring/attendances/${attendanceId}`)
      .set('Cookie', hrdCookie)
      .expect(404);
    await request(app.getHttpServer())
      .patch(`/api/monitoring/attendances/${attendanceId}`)
      .set('Cookie', hrdCookie)
      .send({ type: 'OUT' })
      .expect(404);
    await request(app.getHttpServer())
      .delete(`/api/attendances/${attendanceId}`)
      .set('Cookie', hrdCookie)
      .expect(404);
  });
});
