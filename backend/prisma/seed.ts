import 'dotenv/config';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PasswordHasher } from '@nestjs/authentication';
import { PrismaClient } from '../src/generated/prisma/client.js';

/**
 * Idempotent seed: one HRD account, and two employee accounts with sample
 * data (never real employee data). Credentials are documented in README.
 *
 * Run with `pnpm seed` after `pnpm prisma migrate deploy`.
 */
const SEED_ACCOUNTS = [
  {
    nik: 'HRD0001',
    name: 'Sari Admin HRD',
    email: 'hrd@hadirwfh.test',
    password: 'HrdPassword123',
    role: 'HRD' as const,
    department: 'Human Resources',
    position: 'HR Manager',
  },
  {
    nik: 'EMP0001',
    name: 'Budi Santoso',
    email: 'budi@hadirwfh.test',
    password: 'EmployeePassword123',
    role: 'EMPLOYEE' as const,
    department: 'Engineering',
    position: 'Software Engineer',
  },
  {
    nik: 'EMP0002',
    name: 'Citra Dewi',
    email: 'citra@hadirwfh.test',
    password: 'EmployeePassword123',
    role: 'EMPLOYEE' as const,
    department: 'Finance',
    position: 'Accountant',
  },
];

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is not set (see .env.example)');
  }

  const prisma = new PrismaClient({
    adapter: new PrismaMariaDb(databaseUrl),
  });
  const hasher = new PasswordHasher();

  try {
    for (const account of SEED_ACCOUNTS) {
      const passwordHash = await hasher.hash(account.password);

      await prisma.employee.upsert({
        where: { email: account.email },
        update: {},
        create: {
          nik: account.nik,
          name: account.name,
          email: account.email,
          passwordHash,
          role: account.role,
          department: account.department,
          position: account.position,
        },
      });

      console.log(`Seeded ${account.role}: ${account.email}`);
    }
  } finally {
    await prisma.$disconnect();
  }
}

await main();
