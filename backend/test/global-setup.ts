import { execSync } from 'node:child_process';

/**
 * Runs once before any e2e file. The files run in parallel workers, so the
 * migration must not run inside each of them: concurrent `migrate deploy`
 * processes contend on the same database.
 */
export default function setup() {
  const url = new URL(
    process.env.E2E_DATABASE_URL ??
      process.env.DATABASE_URL ??
      'mysql://root:@localhost:3306/hadirwfh',
  );
  url.pathname = '/hadirwfh_e2e';

  execSync('pnpm exec prisma migrate deploy', {
    cwd: process.cwd(),
    env: { ...process.env, DATABASE_URL: url.toString() },
    stdio: 'pipe',
  });
}
