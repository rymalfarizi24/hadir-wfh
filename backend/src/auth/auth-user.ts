import type { Role } from '../generated/prisma/enums.js';

/** The signed-in employee, as the API exposes it (never includes the hash). */
export interface AuthUser {
  id: number;
  nik: string;
  name: string;
  email: string;
  role: Role;
  isActive: boolean;
}

export const AUTH_USER_SELECT = {
  id: true,
  nik: true,
  name: true,
  email: true,
  role: true,
  isActive: true,
} as const;

declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: AuthUser;
  }
}
