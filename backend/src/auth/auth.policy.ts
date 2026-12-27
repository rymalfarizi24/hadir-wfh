import { Policy } from '@nestjs/authorization';
import type { AuthUser } from './auth-user.js';

/** Route-level checks: signed in, or signed in with a role. */
@Policy()
export class AuthPolicy {
  signedIn(user: AuthUser | null): boolean {
    return user !== null;
  }

  hrd(user: AuthUser | null): boolean {
    return user?.role === 'HRD';
  }

  employee(user: AuthUser | null): boolean {
    return user?.role === 'EMPLOYEE';
  }
}
