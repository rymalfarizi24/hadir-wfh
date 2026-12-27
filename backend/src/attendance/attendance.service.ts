import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  PayloadTooLargeException,
  UnsupportedMediaTypeException,
} from '@nestjs/common';
import type { AuthUser } from '../auth/auth-user.js';
import type { AttendanceRecord } from './attendance.repository.js';
import { AttendanceRepository } from './attendance.repository.js';
import type { MyHistoryQuery } from './attendance.schemas.js';
import {
  MAX_PHOTO_BYTES,
  PhotoStorageService,
  UnsupportedPhotoError,
} from './photo-storage.service.js';
import { dateKeyToWorkDate, wibDateKey, workDateFromInstant } from './wib.js';

interface SubmittedPhoto {
  buffer: Buffer;
  size: number;
}

export interface AttendanceView {
  id: number;
  employeeId: number;
  /** `YYYY-MM-DD` in WIB, for the client. */
  workDate: string;
  type: 'IN' | 'OUT';
  submittedAt: Date;
  /** The protected route that streams the photo. */
  photoUrl: string;
}

export interface AttendanceHistoryRow {
  id: number;
  workDate: string;
  submittedAt: Date;
  type: 'IN' | 'OUT';
  photoUrl: string;
}

export interface TodayView {
  workDate: string;
  checkIn: AttendanceView | null;
  checkOut: AttendanceView | null;
}

/** Prisma's unique-constraint violation, by code (no runtime import needed). */
function isUniqueViolation(error: unknown): error is { code: 'P2002' } {
  return (
    typeof error === 'object' &&
    error !== null &&
    (error as { code?: unknown }).code === 'P2002'
  );
}

function toView(record: AttendanceRecord): AttendanceView {
  return {
    id: record.id,
    employeeId: record.employeeId,
    workDate: record.workDate.toISOString().slice(0, 10),
    type: record.type,
    submittedAt: record.submittedAt,
    photoUrl: `/api/attendances/${record.id}/photo`,
  };
}

@Injectable()
export class AttendanceService {
  constructor(
    private readonly attendances: AttendanceRepository,
    private readonly photos: PhotoStorageService,
  ) {}

  /**
   * Records the server's current time for `type`, after the business rules:
   * one IN and one OUT per WIB day, OUT only after IN on that day. The
   * unique index is the final guard against two racing requests.
   */
  async submit(
    employee: AuthUser,
    type: 'IN' | 'OUT',
    photo: SubmittedPhoto | undefined,
    now: Date = new Date(),
  ): Promise<AttendanceView> {
    const buffer = this.requirePhoto(photo);
    const workDate = workDateFromInstant(now);
    const todays = await this.attendances.forDay(employee.id, workDate);

    this.assertAllowed(type, todays);

    let photoPath: string;
    try {
      photoPath = await this.photos.save(buffer);
    } catch (error) {
      if (error instanceof UnsupportedPhotoError) {
        throw new UnsupportedMediaTypeException(error.message);
      }
      throw error;
    }

    try {
      const created = await this.attendances.create({
        employeeId: employee.id,
        workDate,
        type,
        submittedAt: now,
        photoPath,
      });

      return toView(created);
    } catch (error) {
      // Only the file created above belongs to this request.
      await this.photos.remove(photoPath);

      if (isUniqueViolation(error)) {
        throw new ConflictException(
          type === 'IN'
            ? 'You have already clocked in today'
            : 'You have already clocked out today',
        );
      }

      throw error;
    }
  }

  /** The signed-in employee's history, newest first. */
  async history(
    employee: AuthUser,
    query: MyHistoryQuery,
  ): Promise<AttendanceHistoryRow[]> {
    this.assertRange(query);

    const rows = await this.attendances.history(employee.id, {
      from: query.from ? dateKeyToWorkDate(query.from) : undefined,
      to: query.to ? dateKeyToWorkDate(query.to) : undefined,
    });

    return rows.map((row) => ({
      id: row.id,
      workDate: row.workDate.toISOString().slice(0, 10),
      submittedAt: row.submittedAt,
      type: row.type,
      photoUrl: `/api/attendances/${row.id}/photo`,
    }));
  }

  /** Today's IN/OUT for the employee, in WIB. */
  async today(employee: AuthUser, now: Date = new Date()): Promise<TodayView> {
    const workDate = workDateFromInstant(now);
    const rows = await this.attendances.forDay(employee.id, workDate);
    const checkIn = rows.find((row) => row.type === 'IN');
    const checkOut = rows.find((row) => row.type === 'OUT');

    return {
      workDate: wibDateKey(now),
      checkIn: checkIn ? toView(checkIn) : null,
      checkOut: checkOut ? toView(checkOut) : null,
    };
  }

  /**
   * The photo of one attendance. Only its owner or HRD may read it; anyone
   * else gets 403, and a missing row 404, so no data leaks by probing ids.
   */
  async photo(
    id: number,
    user: AuthUser,
  ): Promise<{ path: string; contentType: string }> {
    const attendance = await this.attendances.findById(id);

    if (!attendance) throw new NotFoundException('Attendance not found');

    if (user.role !== 'HRD' && attendance.employeeId !== user.id) {
      throw new ForbiddenException('You cannot view this photo');
    }

    return {
      path: this.photos.pathOf(attendance.photoPath),
      contentType: this.photos.contentTypeOf(attendance.photoPath),
    };
  }

  private requirePhoto(photo: SubmittedPhoto | undefined): Buffer {
    if (!photo || photo.size === 0) {
      throw new BadRequestException('Photo is required');
    }

    if (photo.size > MAX_PHOTO_BYTES) {
      throw new PayloadTooLargeException('Photo must be at most 5 MB');
    }

    return photo.buffer;
  }

  private assertAllowed(
    type: 'IN' | 'OUT',
    todays: { type: 'IN' | 'OUT' }[],
  ): void {
    const hasIn = todays.some((row) => row.type === 'IN');
    const hasOut = todays.some((row) => row.type === 'OUT');

    if (type === 'IN' && hasIn) {
      throw new ConflictException('You have already clocked in today');
    }

    if (type === 'OUT' && !hasIn) {
      throw new BadRequestException('Clock in before clocking out');
    }

    if (type === 'OUT' && hasOut) {
      throw new ConflictException('You have already clocked out today');
    }
  }

  private assertRange(query: MyHistoryQuery): void {
    if (query.from && query.to && query.from > query.to) {
      throw new BadRequestException('`from` must not be after `to`');
    }
  }
}
