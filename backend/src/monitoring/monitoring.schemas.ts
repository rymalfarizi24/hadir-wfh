import { z } from 'zod';
import { dateKeySchema } from '../attendance/wib.js';

export const monitoringQuerySchema = z.object({
  /** `YYYY-MM-DD` in WIB. Defaults to today on the server. */
  date: dateKeySchema.optional(),
  employeeId: z.coerce.number().int().positive().optional(),
});

export type MonitoringQuery = z.infer<typeof monitoringQuerySchema>;
