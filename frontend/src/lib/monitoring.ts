import { apiRequest } from './api'

export interface AttendanceCell {
  id: number
  submittedAt: string
  photoUrl: string
}

export interface MonitoringRow {
  employeeId: number
  nik: string
  name: string
  department: string | null
  checkIn: AttendanceCell | null
  checkOut: AttendanceCell | null
}

export interface MonitoringView {
  date: string
  rows: MonitoringRow[]
  summary: { employees: number; checkedIn: number; checkedOut: number }
}

export interface DashboardAbsentee {
  id: number
  nik: string
  name: string
  department: string | null
}

export interface DashboardView {
  date: string
  totalActiveEmployees: number
  present: number
  notCheckedIn: number
  checkedOut: number
  attendanceRate: number
  absentees: DashboardAbsentee[]
}

export function getMonitoring(
  date: string,
  employeeId?: number,
): Promise<MonitoringView> {
  const params = new URLSearchParams({ date })
  if (employeeId) params.set('employeeId', String(employeeId))

  return apiRequest<MonitoringView>(
    `/monitoring/attendances?${params.toString()}`,
  )
}

export function getDashboard(): Promise<DashboardView> {
  return apiRequest<DashboardView>('/monitoring/dashboard')
}
