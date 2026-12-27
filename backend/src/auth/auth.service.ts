import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import type { AuthUser } from './auth-user.js';
import { AuthRepository } from './auth.repository.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly employees: AuthRepository,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  /**
   * The signed-in employee, or `null` for a wrong email, password, or an
   * inactive account. The hash is checked even for unknown emails so the
   * response time does not reveal which emails exist.
   */
  async validateCredentials(
    email: string,
    password: string,
  ): Promise<AuthUser | null> {
    const found = await this.employees.findCredentials(email);
    const valid = await this.passwordHasher.verify(
      password,
      found?.passwordHash,
    );

    if (!valid || !found || !found.user.isActive) return null;

    return found.user;
  }

  async login(email: string, password: string): Promise<AuthUser> {
    const user = await this.validateCredentials(email, password);

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return user;
  }
}
