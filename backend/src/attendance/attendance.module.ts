import { Module } from '@nestjs/common';
import { AttendanceController } from './attendance.controller.js';
import { AttendancePolicy } from './attendance.policy.js';
import { AttendanceRepository } from './attendance.repository.js';
import { AttendanceService } from './attendance.service.js';
import { PhotoStorageService } from './photo-storage.service.js';

@Module({
  controllers: [AttendanceController],
  providers: [
    AttendanceService,
    AttendanceRepository,
    AttendancePolicy,
    PhotoStorageService,
  ],
})
export class AttendanceModule {}
