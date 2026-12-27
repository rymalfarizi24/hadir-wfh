import { validateEnv } from './env.js';

const validEnv = {
  DATABASE_URL: 'mysql://root:secret@localhost:3306/hadirwfh',
  JWT_SECRET: 'a'.repeat(32),
};

describe('validateEnv', () => {
  it('applies defaults for optional values', () => {
    const env = validateEnv(validEnv);

    expect(env).toMatchObject({
      NODE_ENV: 'development',
      PORT: 3000,
      JWT_TTL: '12h',
      COOKIE_SECURE: false,
      FRONTEND_ORIGIN: 'http://localhost:5173',
      UPLOAD_DIR: 'uploads',
    });
  });

  it('coerces numbers and booleans', () => {
    const env = validateEnv({
      ...validEnv,
      PORT: '4000',
      COOKIE_SECURE: 'true',
    });

    expect(env.PORT).toBe(4000);
    expect(env.COOKIE_SECURE).toBe(true);
  });

  it('rejects a missing JWT_SECRET', () => {
    const { JWT_SECRET: _ignored, ...withoutSecret } = validEnv;

    expect(() => validateEnv(withoutSecret)).toThrow(/JWT_SECRET/);
  });

  it('rejects a JWT_SECRET shorter than 32 bytes', () => {
    expect(() => validateEnv({ ...validEnv, JWT_SECRET: 'too-short' })).toThrow(
      /JWT_SECRET must be at least 32 bytes/,
    );
  });

  it('rejects a non-mysql DATABASE_URL', () => {
    expect(() =>
      validateEnv({
        ...validEnv,
        DATABASE_URL: 'postgresql://localhost/hadirwfh',
      }),
    ).toThrow(/mysql/);
  });

  it('rejects an invalid FRONTEND_ORIGIN', () => {
    expect(() =>
      validateEnv({ ...validEnv, FRONTEND_ORIGIN: 'not a url' }),
    ).toThrow(/FRONTEND_ORIGIN/);
  });
});
