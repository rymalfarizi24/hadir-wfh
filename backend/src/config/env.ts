import { z } from 'zod';

/**
 * Environment for the backend, validated once at startup.
 *
 * - `JWT_SECRET` must be at least 32 bytes: HS256 rejects shorter keys.
 * - `COOKIE_SECURE` defaults to false so the session cookie works on plain
 *   HTTP locally; production runs behind HTTPS and sets it to true.
 */
export const envSchema = z.object({
  NODE_ENV: z
    .enum(['development', 'test', 'production'])
    .default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z
    .string()
    .min(1)
    .startsWith(
      'mysql://',
      'DATABASE_URL must be a mysql:// connection string',
    ),
  JWT_SECRET: z
    .string()
    .min(32, 'JWT_SECRET must be at least 32 bytes for HS256'),
  JWT_TTL: z.string().min(1).default('12h'),
  COOKIE_SECURE: z.stringbool().default(false),
  FRONTEND_ORIGIN: z.url().default('http://localhost:5173'),
  UPLOAD_DIR: z.string().min(1).default('uploads'),
});

export type Env = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): Env {
  const result = envSchema.safeParse(config);

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  return result.data;
}
