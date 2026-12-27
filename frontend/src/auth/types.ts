export type Role = 'EMPLOYEE' | 'HRD'

export interface User {
  id: number
  nik: string
  name: string
  email: string
  role: Role
  isActive: boolean
}
