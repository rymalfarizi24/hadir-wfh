import {
  Body,
  Controller,
  Get,
  NotFoundException,
  Param,
  Post,
  Query,
  StreamableFile,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { z } from 'zod';
import type { AuthUser } from '../auth/auth-user.js';
import { AttendancePolicy } from './attendance.policy.js';
import type {
  AttendanceHistoryRow,
  AttendanceView,
  TodayView,
} from './attendance.service.js';
import { AttendanceService } from './attendance.service.js';
import type {
  MyHistoryQuery,
  SubmitAttendanceInput,
} from './attendance.schemas.js';
import {
  myHistoryQuerySchema,
  submitAttendanceSchema,
} from './attendance.schemas.js';
import { MAX_PHOTO_BYTES } from './photo-storage.service.js';

const idSchema = z.coerce.number().int().positive();

@Controller('attendances')
export class AttendanceController {
  constructor(private readonly attendances: AttendanceService) {}

  /**
   * The file is buffered in memory (max 5 MB), so its real type can be
   * checked from the bytes before anything is written to disk.
   */
  @Post()
  @Can(AttendancePolicy, 'clockIn')
  @UseInterceptors(
    FileInterceptor('photo', {
      storage: memoryStorage(),
      limits: { fileSize: MAX_PHOTO_BYTES, files: 1 },
    }),
  )
  submit(
    @CurrentUser() user: AuthUser,
    @UploadedFile() photo: Express.Multer.File | undefined,
    @Body({ schema: submitAttendanceSchema }) body: SubmitAttendanceInput,
  ): Promise<AttendanceView> {
    return this.attendances.submit(user, body.type, photo);
  }

  @Get('today')
  @Can(AttendancePolicy, 'own')
  today(@CurrentUser() user: AuthUser): Promise<TodayView> {
    return this.attendances.today(user);
  }

  @Get('me')
  @Can(AttendancePolicy, 'own')
  history(
    @CurrentUser() user: AuthUser,
    @Query({ schema: myHistoryQuerySchema }) query: MyHistoryQuery,
  ): Promise<AttendanceHistoryRow[]> {
    return this.attendances.history(user, query);
  }

  /**
   * Private photos: the owner or HRD, checked in the service. Not a static
   * route, and never cached by public caches.
   */
  @Get(':id/photo')
  @Can(AttendancePolicy, 'viewPhoto')
  async photo(
    @Param('id', { schema: idSchema }) id: number,
    @CurrentUser() user: AuthUser,
  ): Promise<StreamableFile> {
    const { path, contentType } = await this.attendances.photo(id, user);
    const info = await stat(path).catch(() => null);

    if (!info) throw new NotFoundException('Photo not found');

    return new StreamableFile(createReadStream(path), {
      type: contentType,
      length: info.size,
      disposition: 'inline',
    });
  }
}
