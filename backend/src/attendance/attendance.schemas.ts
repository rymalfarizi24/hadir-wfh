import { z } from 'zod';
import { dateKeySchema } from './wib.js';

export const submitAttendanceSchema = z.strictObject({
  type: z.enum(['IN', 'OUT']),
});

export type SubmitAttendanceInput = z.infer<typeof submitAttendanceSchema>;

export const myHistoryQuerySchema = z.object({
  from: dateKeySchema.optional(),
  to: dateKeySchema.optional(),
});

export type MyHistoryQuery = z.infer<typeof myHistoryQuerySchema>;
