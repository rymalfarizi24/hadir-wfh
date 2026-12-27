import { execSync } from 'node:child_process';
import type { INestApplication } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { Test } from '@nestjs/testing';
import { ThrottlerGuard } from '@nestjs/throttler';
import request from 'supertest';
import { configureApp } from '../src/app.setup.js';

const testDatabaseUrl = new URL(
  process.env.DATABASE_URL ?? 'mysql://root:@localhost:3306/hadirwfh',
);
testDatabaseUrl.pathname = '/hadirwfh_e2e';

process.env.DATABASE_URL = testDatabaseUrl.toString();
process.env.JWT_SECRET ??= 'e2e-secret-that-is-at-least-32-bytes-long';
process.env.NODE_ENV = 'test';

const allowAllThrottler = { canActivate: () => true };

describe('Auth (e2e)', () => {
  let app: INestApplication;
  let prisma: import('../src/prisma/prisma.service.js').PrismaService;

  beforeAll(async () => {
    execSync('pnpm exec prisma migrate deploy', {
      cwd: process.cwd(),
      env: { ...process.env, DATABASE_URL: process.env.DATABASE_URL },
      stdio: 'pipe',
    });

    const { AppModule } = await import('../src/app.module.js');
    const { PrismaService } = await import('../src/prisma/prisma.service.js');
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PasswordHasher)
      .useValue(new PasswordHasher({ logN: 10 }))
      .overrideGuard(ThrottlerGuard)
      .useValue(allowAllThrottler)
      .compile();

    app = moduleRef.createNestApplication();
    configureApp(app, app.get((await import('@nestjs/config')).ConfigService));
    await app.init();
    prisma = app.get(PrismaService);
  });

  afterAll(async () => {
    if (prisma) {
      await prisma.employee.deleteMany({
        where: { email: { endsWith: '@e2e.test' } },
      });
    }
    await app?.close();
  });

  async function createEmployee(
    overrides: { email?: string; password?: string; isActive?: boolean } = {},
  ) {
    const hasher = new PasswordHasher({ logN: 10 });

    return prisma.employee.create({
      data: {
        nik: `E2E${Date.now()}${Math.floor(Math.random() * 1000)}`,
        name: 'E2E Employee',
        email:
          overrides.email ??
          `user${Date.now()}${Math.floor(Math.random() * 1000)}@e2e.test`,
        passwordHash: await hasher.hash(overrides.password ?? 'Password123'),
        isActive: overrides.isActive ?? true,
      },
    });
  }

  it('rejects /auth/me without a cookie (401, missing_credentials)', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/auth/me')
      .expect(401);

    expect(response.body).toMatchObject({ errorCode: 'missing_credentials' });
  });

  it('rejects a wrong password with a generic 401 and no cookie', async () => {
    const employee = await createEmployee({ password: 'Password123' });

    const response = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: employee.email, password: 'wrong-password' })
      .expect(401);

    expect(response.headers['set-cookie']).toBeUndefined();
    expect(response.body.message).toBe('Invalid email or password');
  });

  it('signs in, returns the user without the hash, and sets an httpOnly cookie', async () => {
    const employee = await createEmployee({ password: 'Password123' });

    const response = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: `  ${employee.email.toUpperCase()} `,
        password: 'Password123',
      })
      .expect(200);

    expect(response.body.user).toEqual({
      id: employee.id,
      nik: employee.nik,
      name: employee.name,
      email: employee.email,
      role: 'EMPLOYEE',
      isActive: true,
    });
    expect(response.body.user).not.toHaveProperty('passwordHash');

    const cookie = response.headers['set-cookie']?.[0] ?? '';
    expect(cookie).toMatch(/^access_token=/);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/SameSite=Lax/i);
  });

  it('reads /auth/me with the cookie, then logs out and the cookie stops working', async () => {
    const employee = await createEmployee({ password: 'Password123' });
    const agent = request.agent(app.getHttpServer());

    await agent
      .post('/api/auth/login')
      .send({ email: employee.email, password: 'Password123' })
      .expect(200);

    const me = await agent.get('/api/auth/me').expect(200);
    expect(me.body).toMatchObject({ id: employee.id, email: employee.email });

    await agent.post('/api/auth/logout').expect(204);
    await agent.get('/api/auth/me').expect(401);
  });

  it('refuses an inactive account', async () => {
    const employee = await createEmployee({
      password: 'Password123',
      isActive: false,
    });

    await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({ email: employee.email, password: 'Password123' })
      .expect(401);
  });

  it('refuses a login posted from another origin (CSRF)', async () => {
    const employee = await createEmployee({ password: 'Password123' });

    await request(app.getHttpServer())
      .post('/api/auth/login')
      .set('Origin', 'http://evil.example')
      .send({ email: employee.email, password: 'Password123' })
      .expect(403);
  });

  it('keeps the cookie httpOnly and refuses a forged token', async () => {
    const employee = await createEmployee({ password: 'Password123' });
    const agent = request.agent(app.getHttpServer());

    await agent
      .post('/api/auth/login')
      .send({ email: employee.email, password: 'Password123' })
      .expect(200);

    await request(app.getHttpServer())
      .get('/api/auth/me')
      .set('Cookie', 'access_token=forged.token.value')
      .expect(401);
  });

  describe('login rate limit (real guard)', () => {
    let limitedApp: INestApplication;

    beforeAll(async () => {
      const { AppModule } = await import('../src/app.module.js');
      const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
        .overrideProvider(PasswordHasher)
        .useValue(new PasswordHasher({ logN: 10 }))
        .compile();

      limitedApp = moduleRef.createNestApplication();
      configureApp(
        limitedApp,
        limitedApp.get((await import('@nestjs/config')).ConfigService),
      );
      await limitedApp.init();
    });

    afterAll(async () => {
      await limitedApp?.close();
    });

    it('answers 429 after too many failed attempts', async () => {
      const attempt = () =>
        request(limitedApp.getHttpServer())
          .post('/api/auth/login')
          .send({ email: 'nobody@e2e.test', password: 'wrong-password' });

      const statuses: number[] = [];
      for (let i = 0; i < 12; i += 1) {
        statuses.push((await attempt()).status);
      }

      expect(statuses.slice(0, 10)).toEqual(Array<number>(10).fill(401));
      expect(statuses.slice(10)).toEqual([429, 429]);
    });
  });
});
