import { apiRequest } from './api'

export type AttendanceType = 'IN' | 'OUT'

export interface AttendanceEntry {
  id: number
  employeeId: number
  workDate: string
  type: AttendanceType
  submittedAt: string
  photoUrl: string
}

export interface TodayAttendance {
  workDate: string
  checkIn: AttendanceEntry | null
  checkOut: AttendanceEntry | null
}

export function getTodayAttendance(): Promise<TodayAttendance> {
  return apiRequest<TodayAttendance>('/attendances/today')
}

export function getMyHistory(): Promise<AttendanceEntry[]> {
  return apiRequest<AttendanceEntry[]>('/attendances/me')
}

export function submitAttendance(
  type: AttendanceType,
  photo: File,
): Promise<AttendanceEntry> {
  const form = new FormData()
  form.append('type', type)
  form.append('photo', photo)

  return apiRequest<AttendanceEntry>('/attendances', {
    method: 'POST',
    body: form,
  })
}

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024
export const ALLOWED_PHOTO_TYPES = ['image/jpeg', 'image/png']
