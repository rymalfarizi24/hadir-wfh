import { Policy } from '@nestjs/authorization';
import type { AuthUser } from '../auth/auth-user.js';

/**
 * Attendance is view-only for HRD: they may see every record and its photo,
 * and there is deliberately no ability to change or delete one.
 */
@Policy()
export class AttendancePolicy {
  /** Clocking in and out is an employee action. */
  clockIn(user: AuthUser | null): boolean {
    return user?.role === 'EMPLOYEE';
  }

  /** The employee's own history and photos. */
  own(user: AuthUser | null): boolean {
    return user?.role === 'EMPLOYEE';
  }

  /**
   * Any signed-in user may ask for a photo; whether they may see *this* one
   * (owner or HRD) is a record check in the service.
   */
  viewPhoto(user: AuthUser | null): boolean {
    return user !== null;
  }

  /** Every employee's attendance and photos (monitoring). */
  viewAll(user: AuthUser | null): boolean {
    return user?.role === 'HRD';
  }
}
