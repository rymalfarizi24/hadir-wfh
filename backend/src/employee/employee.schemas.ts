import { z } from 'zod';

const nik = z
  .string()
  .trim()
  .min(1, 'NIK is required')
  .max(30, 'NIK must be at most 30 characters');

const name = z
  .string()
  .trim()
  .min(1, 'Name is required')
  .max(100, 'Name must be at most 100 characters');

const email = z
  .string()
  .trim()
  .toLowerCase()
  .max(254)
  .pipe(z.email('Enter a valid email address'));

// bcrypt-era rule kept for a clear message; the hasher accepts up to 4 KiB.
const password = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(72, 'Password must be at most 72 characters');

const optionalText = z
  .string()
  .trim()
  .max(100, 'Must be at most 100 characters')
  .optional();

// Strict on purpose: `role`, `passwordHash` and `id` cannot be smuggled in,
// and a misspelt field is a 400 instead of being silently dropped.
export const createEmployeeSchema = z.strictObject({
  nik,
  name,
  email,
  password,
  department: optionalText,
  position: optionalText,
});

export type CreateEmployeeInput = z.infer<typeof createEmployeeSchema>;

export const updateEmployeeSchema = z
  .strictObject({
    nik: nik.optional(),
    name: name.optional(),
    email: email.optional(),
    password: password.optional(),
    department: optionalText,
    position: optionalText,
    isActive: z.boolean().optional(),
  })
  .refine((value) => Object.keys(value).length > 0, 'Nothing to update');

export type UpdateEmployeeInput = z.infer<typeof updateEmployeeSchema>;

export const searchEmployeesSchema = z.object({
  search: z.string().trim().max(100).optional(),
});

export type SearchEmployeesInput = z.infer<typeof searchEmployeesSchema>;
