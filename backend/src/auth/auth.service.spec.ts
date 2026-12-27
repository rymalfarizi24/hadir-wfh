import { UnauthorizedException } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { Test } from '@nestjs/testing';
import { vi } from 'vitest';
import type { AuthUser } from './auth-user.js';
import { AuthRepository } from './auth.repository.js';
import { AuthService } from './auth.service.js';

const activeUser: AuthUser = {
  id: 1,
  nik: 'EMP0001',
  name: 'Budi Santoso',
  email: 'budi@hadirwfh.test',
  role: 'EMPLOYEE',
  isActive: true,
};

describe('AuthService', () => {
  // Cheapest possible scrypt cost keeps the tests fast.
  const hasher = new PasswordHasher({ logN: 10 });
  const repository = { findCredentials: vi.fn(), findActiveById: vi.fn() };
  let service: AuthService;
  let passwordHash: string;

  beforeAll(async () => {
    passwordHash = await hasher.hash('EmployeePassword123');
  });

  beforeEach(async () => {
    vi.resetAllMocks();
    const moduleRef = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: AuthRepository, useValue: repository },
        { provide: PasswordHasher, useValue: hasher },
      ],
    }).compile();
    service = moduleRef.get(AuthService);
  });

  it('returns the user for a correct email and password', async () => {
    repository.findCredentials.mockResolvedValue({
      user: activeUser,
      passwordHash,
    });

    await expect(
      service.validateCredentials('budi@hadirwfh.test', 'EmployeePassword123'),
    ).resolves.toEqual(activeUser);
  });

  it('returns null for a wrong password and for an unknown email', async () => {
    repository.findCredentials.mockResolvedValue({
      user: activeUser,
      passwordHash,
    });
    await expect(
      service.validateCredentials('budi@hadirwfh.test', 'wrong-password'),
    ).resolves.toBeNull();

    repository.findCredentials.mockResolvedValue(null);
    await expect(
      service.validateCredentials(
        'nobody@hadirwfh.test',
        'EmployeePassword123',
      ),
    ).resolves.toBeNull();
  });

  it('returns null for an inactive account even with the right password', async () => {
    repository.findCredentials.mockResolvedValue({
      user: { ...activeUser, isActive: false },
      passwordHash,
    });

    await expect(
      service.validateCredentials('budi@hadirwfh.test', 'EmployeePassword123'),
    ).resolves.toBeNull();
  });

  it('still checks a hash for an unknown email (no timing shortcut)', async () => {
    const verify = vi.spyOn(hasher, 'verify');
    repository.findCredentials.mockResolvedValue(null);

    await service.validateCredentials('nobody@hadirwfh.test', 'whatever');

    expect(verify).toHaveBeenCalledWith('whatever', undefined);
  });

  it('login throws one generic 401 for every failure', async () => {
    repository.findCredentials.mockResolvedValue(null);

    const error = await service
      .login('nobody@hadirwfh.test', 'whatever')
      .catch((caught: unknown) => caught);

    expect(error).toBeInstanceOf(UnauthorizedException);
    expect((error as UnauthorizedException).message).toBe(
      'Invalid email or password',
    );
  });

  it('login returns the user on success', async () => {
    repository.findCredentials.mockResolvedValue({
      user: activeUser,
      passwordHash,
    });

    await expect(
      service.login('budi@hadirwfh.test', 'EmployeePassword123'),
    ).resolves.toEqual(activeUser);
  });
});
