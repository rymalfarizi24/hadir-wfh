import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PasswordHasher } from '@nestjs/authentication';
import { Test } from '@nestjs/testing';
import { ThrottlerGuard } from '@nestjs/throttler';
import request from 'supertest';
import type { EmployeeRecord } from '../src/employee/employee.repository.js';
import { configureApp } from '../src/app.setup.js';

const testDatabaseUrl = new URL(
  process.env.DATABASE_URL ?? 'mysql://root:@localhost:3306/hadirwfh',
);
testDatabaseUrl.pathname = '/hadirwfh_e2e';

process.env.DATABASE_URL = testDatabaseUrl.toString();
process.env.JWT_SECRET ??= 'e2e-secret-that-is-at-least-32-bytes-long';
process.env.NODE_ENV = 'test';

const hasher = new PasswordHasher({ logN: 10 });

describe('Employees (e2e)', () => {
  let app: INestApplication;
  let prisma: import('../src/prisma/prisma.service.js').PrismaService;
  let hrdCookie: string;
  let employeeCookie: string;
  let hrdId: number;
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
        nik: `HRD${suffix}`,
        name: 'E2E HRD',
        email: `hrd-${suffix}@e2e-emp.test`,
        passwordHash,
        role: 'HRD',
      },
    });
    const employee = await prisma.employee.create({
      data: {
        nik: `EMP${suffix}`,
        name: 'E2E Employee',
        email: `emp-${suffix}@e2e-emp.test`,
        passwordHash,
      },
    });
    hrdId = hrd.id;
    employeeId = employee.id;

    hrdCookie = await signIn(`hrd-${suffix}@e2e-emp.test`);
    employeeCookie = await signIn(`emp-${suffix}@e2e-emp.test`);
  });

  afterAll(async () => {
    if (prisma) {
      await prisma.employee.deleteMany({
        where: { email: { endsWith: '@e2e-emp.test' } },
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

  describe('access control', () => {
    it('requires a signed-in user', async () => {
      await request(app.getHttpServer()).get('/api/employees').expect(401);
    });

    it('refuses an employee (403), on every verb and the detail route', async () => {
      const cookie = employeeCookie;

      await request(app.getHttpServer())
        .get('/api/employees')
        .set('Cookie', cookie)
        .expect(403);
      await request(app.getHttpServer())
        .get(`/api/employees/${employeeId}`)
        .set('Cookie', cookie)
        .expect(403);
      await request(app.getHttpServer())
        .post('/api/employees')
        .set('Cookie', cookie)
        .send({
          nik: 'X',
          name: 'X',
          email: 'x@e2e-emp.test',
          password: 'Password123',
        })
        .expect(403);
      await request(app.getHttpServer())
        .patch(`/api/employees/${employeeId}`)
        .set('Cookie', cookie)
        .send({ name: 'Renamed' })
        .expect(403);
    });
  });

  describe('HRD', () => {
    it('lists employees without any password hash', async () => {
      const response = await request(app.getHttpServer())
        .get('/api/employees')
        .set('Cookie', hrdCookie)
        .expect(200);

      const list = response.body as EmployeeRecord[];
      expect(list.length).toBeGreaterThanOrEqual(2);
      for (const row of list) {
        expect(row).not.toHaveProperty('passwordHash');
      }
    });

    it('searches by name and by NIK', async () => {
      const suffix = unique();
      const created = await prisma.employee.create({
        data: {
          nik: `SRCH${suffix}`,
          name: `Searchable ${suffix}`,
          email: `search-${suffix}@e2e-emp.test`,
          passwordHash: await hasher.hash('Password123'),
        },
      });

      const byName = await request(app.getHttpServer())
        .get('/api/employees')
        .query({ search: `Searchable ${suffix}` })
        .set('Cookie', hrdCookie)
        .expect(200);
      expect((byName.body as EmployeeRecord[]).map((row) => row.id)).toContain(
        created.id,
      );

      const byNik = await request(app.getHttpServer())
        .get('/api/employees')
        .query({ search: `SRCH${suffix}` })
        .set('Cookie', hrdCookie)
        .expect(200);
      expect((byNik.body as EmployeeRecord[]).map((row) => row.id)).toEqual([
        created.id,
      ]);
    });

    it('creates an employee that can sign in, with an EMPLOYEE role', async () => {
      const suffix = unique();
      const email = `New-${suffix}@E2E.test`;

      const response = await request(app.getHttpServer())
        .post('/api/employees')
        .set('Cookie', hrdCookie)
        .send({
          nik: `NEW${suffix}`,
          name: 'New Employee',
          email,
          password: 'Password123',
          department: 'Finance',
        })
        .expect(201);

      const created = response.body as EmployeeRecord;
      expect(created).toMatchObject({
        nik: `NEW${suffix}`,
        email: email.toLowerCase(),
        role: 'EMPLOYEE',
        isActive: true,
      });
      expect(created).not.toHaveProperty('passwordHash');

      await signIn(email.toLowerCase());
    });

    it('rejects a duplicate NIK and a duplicate email with 409', async () => {
      const suffix = unique();
      const existing = await prisma.employee.create({
        data: {
          nik: `DUP${suffix}`,
          name: 'Existing',
          email: `dup-${suffix}@e2e-emp.test`,
          passwordHash: 'unused',
        },
      });

      const duplicateNik = await request(app.getHttpServer())
        .post('/api/employees')
        .set('Cookie', hrdCookie)
        .send({
          nik: existing.nik,
          name: 'Someone',
          email: `other-${suffix}@e2e-emp.test`,
          password: 'Password123',
        })
        .expect(409);
      expect(duplicateNik.body.message).toMatch(/NIK/);

      const duplicateEmail = await request(app.getHttpServer())
        .post('/api/employees')
        .set('Cookie', hrdCookie)
        .send({
          nik: `OTHER${suffix}`,
          name: 'Someone',
          email: existing.email,
          password: 'Password123',
        })
        .expect(409);
      expect(duplicateEmail.body.message).toMatch(/email/);
    });

    it('rejects invalid input with 400', async () => {
      const response = await request(app.getHttpServer())
        .post('/api/employees')
        .set('Cookie', hrdCookie)
        .send({ nik: '', name: '', email: 'nope', password: 'short' })
        .expect(400);

      expect(response.body.message).toEqual(expect.any(Array));
    });

    it('rejects an unknown field such as role', async () => {
      await request(app.getHttpServer())
        .post('/api/employees')
        .set('Cookie', hrdCookie)
        .send({
          nik: `ROLE${unique()}`,
          name: 'Escalate',
          email: `role-${unique()}@e2e-emp.test`,
          password: 'Password123',
          role: 'HRD',
        })
        .expect(400);
    });

    it('edits data, resets the password, and the new password works', async () => {
      const suffix = unique();
      const created = await prisma.employee.create({
        data: {
          nik: `EDIT${suffix}`,
          name: 'Before Edit',
          email: `edit-${suffix}@e2e-emp.test`,
          passwordHash: await hasher.hash('Password123'),
        },
      });

      const response = await request(app.getHttpServer())
        .patch(`/api/employees/${created.id}`)
        .set('Cookie', hrdCookie)
        .send({
          name: 'After Edit',
          department: 'Operations',
          password: 'ChangedPassword123',
        })
        .expect(200);

      expect(response.body).toMatchObject({
        id: created.id,
        name: 'After Edit',
        department: 'Operations',
      });

      // The old password stops working; the reset one signs in.
      await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email: created.email, password: 'Password123' })
        .expect(401);

      const relogin = await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email: created.email, password: 'ChangedPassword123' })
        .expect(200);
      expect(relogin.body.user).toMatchObject({ id: created.id });
    });

    it('deactivates an employee, who can then no longer sign in', async () => {
      const suffix = unique();
      const created = await prisma.employee.create({
        data: {
          nik: `DEACT${suffix}`,
          name: 'To Deactivate',
          email: `deact-${suffix}@e2e-emp.test`,
          passwordHash: await hasher.hash('Password123'),
        },
      });
      const cookie = await signIn(created.email);

      await request(app.getHttpServer())
        .patch(`/api/employees/${created.id}`)
        .set('Cookie', hrdCookie)
        .send({ isActive: false })
        .expect(200);

      // Their existing cookie stops working at once (user loaded per request).
      await request(app.getHttpServer())
        .get('/api/auth/me')
        .set('Cookie', cookie)
        .expect(401);

      await request(app.getHttpServer())
        .post('/api/auth/login')
        .send({ email: created.email, password: 'Password123' })
        .expect(401);
    });

    it('refuses to deactivate the last active HRD', async () => {
      // Deactivate the other HRDs this test file may have left active.
      await prisma.employee.updateMany({
        where: {
          role: 'HRD',
          email: { endsWith: '@e2e-emp.test' },
          id: { not: hrdId },
        },
        data: { isActive: false },
      });

      await request(app.getHttpServer())
        .patch(`/api/employees/${hrdId}`)
        .set('Cookie', hrdCookie)
        .send({ isActive: false })
        .expect(400);
    });

    it('answers 404 for an unknown employee', async () => {
      await request(app.getHttpServer())
        .patch('/api/employees/999999999')
        .set('Cookie', hrdCookie)
        .send({ name: 'Nobody' })
        .expect(404);
    });

    it('offers no delete route', async () => {
      await request(app.getHttpServer())
        .delete(`/api/employees/${employeeId}`)
        .set('Cookie', hrdCookie)
        .expect(404);
    });
  });
});
