import type { AuthUser } from './auth-user.js';
import { AuthPolicy } from './auth.policy.js';

const hrd: AuthUser = {
  id: 1,
  nik: 'HRD0001',
  name: 'Sari',
  email: 'hrd@hadirwfh.test',
  role: 'HRD',
  isActive: true,
};

const employee: AuthUser = {
  ...hrd,
  id: 2,
  nik: 'EMP0001',
  email: 'budi@hadirwfh.test',
  role: 'EMPLOYEE',
};

describe('AuthPolicy', () => {
  const policy = new AuthPolicy();

  it('signedIn accepts any user and refuses a guest', () => {
    expect(policy.signedIn(hrd)).toBe(true);
    expect(policy.signedIn(employee)).toBe(true);
    expect(policy.signedIn(null)).toBe(false);
  });

  it('hrd allows only HRD', () => {
    expect(policy.hrd(hrd)).toBe(true);
    expect(policy.hrd(employee)).toBe(false);
    expect(policy.hrd(null)).toBe(false);
  });

  it('employee allows only employees', () => {
    expect(policy.employee(employee)).toBe(true);
    expect(policy.employee(hrd)).toBe(false);
    expect(policy.employee(null)).toBe(false);
  });
});
