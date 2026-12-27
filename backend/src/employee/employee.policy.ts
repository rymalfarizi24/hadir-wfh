import { Policy } from '@nestjs/authorization';
import type { AuthUser } from '../auth/auth-user.js';

/** Employee master data is HRD-only. */
@Policy()
export class EmployeePolicy {
  manage(user: AuthUser | null): boolean {
    return user?.role === 'HRD';
  }
}
