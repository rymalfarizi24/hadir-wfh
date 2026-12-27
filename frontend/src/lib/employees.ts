import type { Role } from '../auth/types'
import { apiRequest } from './api'

export interface Employee {
  id: number
  nik: string
  name: string
  email: string
  role: Role
  department: string | null
  position: string | null
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface CreateEmployeeInput {
  nik: string
  name: string
  email: string
  password: string
  department?: string
  position?: string
}

export interface UpdateEmployeeInput {
  nik?: string
  name?: string
  email?: string
  password?: string
  department?: string
  position?: string
  isActive?: boolean
}

export function listEmployees(search: string): Promise<Employee[]> {
  const query = search.trim()
  return apiRequest<Employee[]>(
    query ? `/employees?search=${encodeURIComponent(query)}` : '/employees',
  )
}

export function createEmployee(input: CreateEmployeeInput): Promise<Employee> {
  return apiRequest<Employee>('/employees', {
    method: 'POST',
    body: JSON.stringify(input),
  })
}

export function updateEmployee(
  id: number,
  input: UpdateEmployeeInput,
): Promise<Employee> {
  return apiRequest<Employee>(`/employees/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  })
}
