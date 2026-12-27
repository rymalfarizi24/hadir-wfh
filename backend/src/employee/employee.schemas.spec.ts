import {
  createEmployeeSchema,
  searchEmployeesSchema,
  updateEmployeeSchema,
} from './employee.schemas.js';

describe('createEmployeeSchema', () => {
  const valid = {
    nik: 'EMP0100',
    name: 'Dewi Lestari',
    email: ' DEWI@HadirWFH.test ',
    password: 'Password123',
  };

  it('trims and lowercases the email, and defaults optional text away', () => {
    expect(createEmployeeSchema.parse(valid)).toEqual({
      nik: 'EMP0100',
      name: 'Dewi Lestari',
      email: 'dewi@hadirwfh.test',
      password: 'Password123',
    });
  });

  it('rejects an empty NIK or name', () => {
    expect(() => createEmployeeSchema.parse({ ...valid, nik: '  ' })).toThrow(
      /NIK is required/,
    );
    expect(() => createEmployeeSchema.parse({ ...valid, name: '' })).toThrow(
      /Name is required/,
    );
  });

  it('rejects an invalid email', () => {
    expect(() =>
      createEmployeeSchema.parse({ ...valid, email: 'nope' }),
    ).toThrow(/valid email/);
  });

  it('requires a password of at least 8 characters', () => {
    expect(() =>
      createEmployeeSchema.parse({ ...valid, password: 'short' }),
    ).toThrow(/at least 8 characters/);
  });

  it('rejects unknown keys (password hash, role, isActive cannot be set)', () => {
    expect(() =>
      createEmployeeSchema.parse({ ...valid, role: 'HRD' }),
    ).toThrow();

    expect(() =>
      createEmployeeSchema.parse({ ...valid, passwordHash: 'x' }),
    ).toThrow();
  });
});

describe('updateEmployeeSchema', () => {
  it('accepts a partial update', () => {
    expect(updateEmployeeSchema.parse({ name: 'Dewi L' })).toEqual({
      name: 'Dewi L',
    });
  });

  it('accepts deactivating and resetting the password', () => {
    expect(
      updateEmployeeSchema.parse({ isActive: false, password: 'NewPass123' }),
    ).toEqual({ isActive: false, password: 'NewPass123' });
  });

  it('rejects an empty body', () => {
    expect(() => updateEmployeeSchema.parse({})).toThrow(/Nothing to update/);
  });

  it('rejects a short password', () => {
    expect(() => updateEmployeeSchema.parse({ password: 'short' })).toThrow(
      /at least 8 characters/,
    );
  });

  it('accepts an empty department to clear it', () => {
    expect(updateEmployeeSchema.parse({ department: '' })).toEqual({
      department: '',
    });
  });
});

describe('searchEmployeesSchema', () => {
  it('defaults to no search term', () => {
    expect(searchEmployeesSchema.parse({})).toEqual({});
  });

  it('trims the search term', () => {
    expect(searchEmployeesSchema.parse({ search: '  budi ' })).toEqual({
      search: 'budi',
    });
  });
});
