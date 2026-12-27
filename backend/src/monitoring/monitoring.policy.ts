import { Policy } from '@nestjs/authorization';
import type { AuthUser } from '../auth/auth-user.js';

/** Monitoring is HRD-only, and view-only: no ability to change a record. */
@Policy()
export class MonitoringPolicy {
  view(user: AuthUser | null): boolean {
    return user?.role === 'HRD';
  }
}
