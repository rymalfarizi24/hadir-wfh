import { Injectable } from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import {
  AuthenticationError,
  AuthenticationProvider,
  AuthenticationRegistry,
} from '@nestjs/authentication';
import type { AuthUser } from './auth-user.js';
import { AuthRepository } from './auth.repository.js';
import { ACCESS_TOKEN_COOKIE } from './auth.cookies.js';
import { JwtTokens } from './jwt-tokens.js';

/**
 * Reads the JWT from the httpOnly cookie on every request and loads the
 * current employee, so a deactivated account loses access immediately.
 */
@Injectable()
export class JwtCookieProvider extends AuthenticationProvider<AuthUser> {
  constructor(
    private readonly tokens: JwtTokens,
    private readonly employees: AuthRepository,
    registry: AuthenticationRegistry,
  ) {
    super();
    registry.registerProvider(this);
  }

  async authenticate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>();
    const token: unknown = request.cookies?.[ACCESS_TOKEN_COOKIE];

    if (typeof token !== 'string' || token.length === 0) return null;

    let sub: string | undefined;
    try {
      ({ sub } = await this.tokens.verify(token));
    } catch {
      throw new AuthenticationError('Invalid or expired token');
    }

    const employeeId = Number(sub);
    const user =
      Number.isInteger(employeeId) && employeeId > 0
        ? await this.employees.findActiveById(employeeId)
        : null;

    if (!user) throw new AuthenticationError('Invalid or expired token');

    return { user };
  }

  challenge() {
    return 'Cookie';
  }
}
