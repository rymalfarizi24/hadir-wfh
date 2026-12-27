import { loginSchema } from './auth.schemas.js';

describe('loginSchema', () => {
  it('normalizes the email (trim + lowercase)', () => {
    expect(
      loginSchema.parse({ email: '  HRD@HadirWFH.test ', password: 'x' }),
    ).toEqual({ email: 'hrd@hadirwfh.test', password: 'x' });
  });

  it('rejects an invalid email', () => {
    expect(() =>
      loginSchema.parse({ email: 'not-an-email', password: 'x' }),
    ).toThrow(/valid email/);
  });

  it('rejects an empty password', () => {
    expect(() => loginSchema.parse({ email: 'a@b.co', password: '' })).toThrow(
      /Password is required/,
    );
  });

  it('rejects a password over 4 KiB (hasher limit)', () => {
    expect(() =>
      loginSchema.parse({ email: 'a@b.co', password: 'x'.repeat(4097) }),
    ).toThrow();
  });
});
