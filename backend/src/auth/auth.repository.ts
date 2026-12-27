import { Injectable } from '@nestjs/common';
import type { AuthUser } from './auth-user.js';
import { AUTH_USER_SELECT } from './auth-user.js';
import { PrismaService } from '../prisma/prisma.service.js';

export interface EmployeeCredentials {
  user: AuthUser;
  passwordHash: string;
}

@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  /** The employee and password hash for an email, active or not. */
  async findCredentials(email: string): Promise<EmployeeCredentials | null> {
    const found = await this.prisma.employee.findUnique({
      where: { email },
      select: { ...AUTH_USER_SELECT, passwordHash: true },
    });

    if (!found) return null;

    const { passwordHash, ...user } = found;
    return { user, passwordHash };
  }

  /** The active employee behind a token; inactive accounts end their session. */
  findActiveById(id: number): Promise<AuthUser | null> {
    return this.prisma.employee.findFirst({
      where: { id, isActive: true },
      select: AUTH_USER_SELECT,
    });
  }
}
