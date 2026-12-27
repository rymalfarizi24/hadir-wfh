import { Controller, Get, Query } from '@nestjs/common';
import { Can } from '@nestjs/authorization';
import { MonitoringPolicy } from './monitoring.policy.js';
import type { MonitoringQuery } from './monitoring.schemas.js';
import { monitoringQuerySchema } from './monitoring.schemas.js';
import type { DashboardView, MonitoringView } from './monitoring.service.js';
import { MonitoringService } from './monitoring.service.js';

/** HRD's view of everyone's attendance. Read-only by design: no PATCH/DELETE. */
@Controller('monitoring')
export class MonitoringController {
  constructor(private readonly monitoring: MonitoringService) {}

  @Get('attendances')
  @Can(MonitoringPolicy, 'view')
  attendances(
    @Query({ schema: monitoringQuerySchema }) query: MonitoringQuery,
  ): Promise<MonitoringView> {
    return this.monitoring.day(query);
  }

  /** Headline numbers for the HRD dashboard, for today in WIB. */
  @Get('dashboard')
  @Can(MonitoringPolicy, 'view')
  dashboard(): Promise<DashboardView> {
    return this.monitoring.dashboard();
  }
}
