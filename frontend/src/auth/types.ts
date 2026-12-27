export type Role = 'EMPLOYEE' | 'HRD'

export interface User {
  id: number
  nik: string
  name: string
  email: string
  role: Role
  isActive: boolean
}

/** Where a signed-in user starts: HRD lands on the dashboard. */
export function homeFor(role: Role): string {
  return role === 'HRD' ? '/dashboard' : '/'
}
