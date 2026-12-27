import { mkdtempSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PasswordHasher } from '@nestjs/authentication';
import { Test } from '@nestjs/testing';
import { ThrottlerGuard } from '@nestjs/throttler';
import request from 'supertest';
import { configureApp } from '../src/app.setup.js';

const testDatabaseUrl = new URL(
  process.env.DATABASE_URL ?? 'mysql://root:@localhost:3306/hadirwfh',
);
testDatabaseUrl.pathname = '/hadirwfh_e2e';

const uploadRoot = mkdtempSync(join(tmpdir(), 'hadirwfh-e2e-uploads-'));

process.env.DATABASE_URL = testDatabaseUrl.toString();
process.env.JWT_SECRET ??= 'e2e-secret-that-is-at-least-32-bytes-long';
process.env.UPLOAD_DIR = uploadRoot;
process.env.NODE_ENV = 'test';

const hasher = new PasswordHasher({ logN: 10 });

// 1x1 PNG.
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64',
);

describe('Attendance (e2e)', () => {
  let app: INestApplication;
  let prisma: import('../src/prisma/prisma.service.js').PrismaService;
  let hrdCookie: string;
  let employeeCookie: string;
  let otherCookie: string;
  let employeeId: number;

  const unique = () => `${Date.now()}${Math.floor(Math.random() * 10_000)}`;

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
        nik: `AHRD${suffix}`,
        name: 'Attendance HRD',
        email: `ahrd-${suffix}@e2e-att.test`,
        passwordHash,
        role: 'HRD',
      },
    });
    const employee = await prisma.employee.create({
      data: {
        nik: `AEMP${suffix}`,
        name: 'Attendance Employee',
        email: `aemp-${suffix}@e2e-att.test`,
        passwordHash,
      },
    });
    const other = await prisma.employee.create({
      data: {
        nik: `AOTH${suffix}`,
        name: 'Other Employee',
        email: `aoth-${suffix}@e2e-att.test`,
        passwordHash,
      },
    });
    employeeId = employee.id;

    hrdCookie = await signIn(hrd.email);
    employeeCookie = await signIn(employee.email);
    otherCookie = await signIn(other.email);
  });

  afterAll(async () => {
    if (prisma) {
      // Attendance rows reference employees, so they go first.
      await prisma.attendance.deleteMany({
        where: { employee: { email: { endsWith: '@e2e-att.test' } } },
      });
      await prisma.employee.deleteMany({
        where: { email: { endsWith: '@e2e-att.test' } },
      });
    }
    await app?.close();
    rmSync(uploadRoot, { recursive: true, force: true });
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

  const submit = (
    type: 'IN' | 'OUT',
    file: Buffer | null = PNG,
    cookie = employeeCookie,
  ) => {
    let req = request(app.getHttpServer())
      .post('/api/attendances')
      .set('Cookie', cookie)
      .field('type', type);

    if (file)
      req = req.attach('photo', file, {
        filename: 'proof.png',
        contentType: 'image/png',
      });
    return req;
  };

  describe('access control', () => {
    it('requires a signed-in user', async () => {
      await request(app.getHttpServer())
        .post('/api/attendances')
        .field('type', 'IN')
        .expect(401);
      await request(app.getHttpServer()).get('/api/attendances/me').expect(401);
    });

    it('refuses HRD on clock-in and history (403)', async () => {
      await request(app.getHttpServer())
        .post('/api/attendances')
        .set('Cookie', hrdCookie)
        .field('type', 'IN')
        .attach('photo', PNG, { filename: 'p.png', contentType: 'image/png' })
        .expect(403);

      await request(app.getHttpServer())
        .get('/api/attendances/me')
        .set('Cookie', hrdCookie)
        .expect(403);
      await request(app.getHttpServer())
        .get('/api/attendances/today')
        .set('Cookie', hrdCookie)
        .expect(403);
    });
  });

  describe('clock in and out', () => {
    it('rejects a request without a photo', async () => {
      await submit('IN', null).expect(400);
    });

    it('rejects a file that is not an image', async () => {
      await submit('IN', Buffer.from('just text, not an image')).expect(415);
    });

    it('rejects a file over 5 MB', async () => {
      const big = Buffer.concat([PNG, Buffer.alloc(5 * 1024 * 1024)]);
      await submit('IN', big).expect(413);
    });

    it('rejects an unknown type value', async () => {
      await request(app.getHttpServer())
        .post('/api/attendances')
        .set('Cookie', employeeCookie)
        .field('type', 'LUNCH')
        .attach('photo', PNG, { filename: 'p.png', contentType: 'image/png' })
        .expect(400);
    });

    it('refuses clock-out before clock-in', async () => {
      await submit('OUT').expect(400);
    });

    let checkInId: number;

    it('records a clock-in with the server time and stores the photo', async () => {
      const before = Date.now();
      const response = await submit('IN').expect(201);
      const after = Date.now();

      expect(response.body).toMatchObject({
        employeeId,
        type: 'IN',
        workDate: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      });
      const recorded = new Date(response.body.submittedAt as string).getTime();
      expect(recorded).toBeGreaterThanOrEqual(before - 1000);
      expect(recorded).toBeLessThanOrEqual(after + 1000);
      checkInId = response.body.id as number;

      // One file under <UPLOAD_DIR>/attendances, named randomly.
      const files = readdirSync(join(uploadRoot, 'attendances'));
      expect(files.some((name) => /^[0-9a-f-]{36}\.png$/.test(name))).toBe(
        true,
      );
    });

    it('refuses a second clock-in the same day (409)', async () => {
      await submit('IN').expect(409);
    });

    it('records a clock-out after clock-in', async () => {
      const response = await submit('OUT').expect(201);
      expect(response.body).toMatchObject({ type: 'OUT' });
    });

    it('refuses a second clock-out (409)', async () => {
      await submit('OUT').expect(409);
    });

    it('answers /today with both halves', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/attendances/today')
        .set('Cookie', employeeCookie)
        .expect(200);

      expect(response.body).toMatchObject({
        checkIn: { type: 'IN' },
        checkOut: { type: 'OUT' },
      });
    });

    it('lists the day in history (newest day first, IN before OUT)', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/attendances/me')
        .set('Cookie', employeeCookie)
        .expect(200);

      const rows = response.body as { type: string; photoUrl: string }[];
      expect(rows.map((row) => row.type)).toEqual(['IN', 'OUT']);
      for (const row of rows) {
        expect(row.photoUrl).toMatch(/^\/api\/attendances\/\d+\/photo$/);
      }
    });

    it('filters history by a date window', async () => {
      const today = new Date().toISOString().slice(0, 10);
      const future = '2999-01-01';

      const included = await request(app.getHttpServer())
        .get(`/api/attendances/me?from=${today}`)
        .set('Cookie', employeeCookie)
        .expect(200);
      // The window is WIB, so "today" UTC may be the day before in Jakarta.
      expect((included.body as unknown[]).length).toBeGreaterThan(0);

      const excluded = await request(app.getHttpServer())
        .get(`/api/attendances/me?from=${future}`)
        .set('Cookie', employeeCookie)
        .expect(200);
      expect(excluded.body).toEqual([]);

      await request(app.getHttpServer())
        .get(`/api/attendances/me?from=${future}&to=${today}`)
        .set('Cookie', employeeCookie)
        .expect(400);
    });

    it('serves the photo to its owner as the stored image', async () => {
      const response = await request(app.getHttpServer())
        .get(`/api/attendances/${checkInId}/photo`)
        .set('Cookie', employeeCookie)
        .buffer(true)
        .expect(200);

      expect(response.headers['content-type']).toBe('image/png');
      expect((response.body as Buffer).equals(PNG)).toBe(true);
    });

    it('refuses another employee the photo (403)', async () => {
      await request(app.getHttpServer())
        .get(`/api/attendances/${checkInId}/photo`)
        .set('Cookie', otherCookie)
        .expect(403);
    });

    it('lets HRD read any photo', async () => {
      await request(app.getHttpServer())
        .get(`/api/attendances/${checkInId}/photo`)
        .set('Cookie', hrdCookie)
        .expect(200);
    });

    it('answers 404 for a photo of an unknown attendance', async () => {
      await request(app.getHttpServer())
        .get('/api/attendances/999999999/photo')
        .set('Cookie', employeeCookie)
        .expect(404);
    });

    it('offers no route to change or delete attendance', async () => {
      await request(app.getHttpServer())
        .patch(`/api/attendances/${checkInId}`)
        .set('Cookie', hrdCookie)
        .send({ type: 'OUT' })
        .expect(404);
      await request(app.getHttpServer())
        .delete(`/api/attendances/${checkInId}`)
        .set('Cookie', hrdCookie)
        .expect(404);
    });

    it('accepts a JPEG photo', async () => {
      // A fresh employee, so the day is still open for an IN.
      const suffix = unique();
      const jpegEmployee = await prisma.employee.create({
        data: {
          nik: `JPEG${suffix}`,
          name: 'JPEG Employee',
          email: `jpeg-${suffix}@e2e-att.test`,
          passwordHash: await hasher.hash('Password123'),
        },
      });
      const cookie = await signIn(jpegEmployee.email);

      const jpeg = Buffer.from(
        '/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==',
        'base64',
      );

      const response = await request(app.getHttpServer())
        .post('/api/attendances')
        .set('Cookie', cookie)
        .field('type', 'IN')
        .attach('photo', jpeg, {
          filename: 'proof.jpg',
          contentType: 'image/jpeg',
        })
        .expect(201);

      const photo = await request(app.getHttpServer())
        .get(`/api/attendances/${response.body.id as number}/photo`)
        .set('Cookie', cookie)
        .expect(200);
      expect(photo.headers['content-type']).toBe('image/jpeg');
    });
  });
});
