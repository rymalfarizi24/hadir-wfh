import { useState, type FormEvent, type ReactNode } from 'react'
import { ApiError } from '../lib/api'
import {
  createEmployee,
  updateEmployee,
  type CreateEmployeeInput,
  type Employee,
} from '../lib/employees'

interface FormState {
  nik: string
  name: string
  email: string
  password: string
  department: string
  position: string
}

function initialState(employee?: Employee): FormState {
  return {
    nik: employee?.nik ?? '',
    name: employee?.name ?? '',
    email: employee?.email ?? '',
    password: '',
    department: employee?.department ?? '',
    position: employee?.position ?? '',
  }
}

export function EmployeeForm({
  employee,
  onSaved,
  onCancel,
}: {
  employee?: Employee
  onSaved: (saved: Employee) => void
  onCancel: () => void
}) {
  const editing = Boolean(employee)
  const [form, setForm] = useState<FormState>(() => initialState(employee))
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  function update(field: keyof FormState, value: string) {
    setForm((current) => ({ ...current, [field]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (!editing && form.password.length < 8) {
      setError('Password awal minimal 8 karakter.')
      return
    }
    if (editing && form.password.length > 0 && form.password.length < 8) {
      setError('Password baru minimal 8 karakter.')
      return
    }

    setSubmitting(true)

    try {
      const saved = employee
        ? await updateEmployee(employee.id, {
            nik: form.nik,
            name: form.name,
            email: form.email,
            password: form.password || undefined,
            department: form.department,
            position: form.position,
          })
        : await createEmployee(toCreate(form))

      onSaved(saved)
    } catch (caught) {
      setError(errorMessage(caught))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="NIK" required>
          <input
            value={form.nik}
            onChange={(event) => update('nik', event.target.value)}
            required
            maxLength={30}
            className={inputClass}
          />
        </Field>
        <Field label="Nama" required>
          <input
            value={form.name}
            onChange={(event) => update('name', event.target.value)}
            required
            maxLength={100}
            className={inputClass}
          />
        </Field>
        <Field label="Email" required className="sm:col-span-2">
          <input
            type="email"
            value={form.email}
            onChange={(event) => update('email', event.target.value)}
            required
            autoComplete="off"
            className={inputClass}
          />
        </Field>
        <Field
          label={editing ? 'Password baru (kosongkan bila tetap)' : 'Password awal'}
          required={!editing}
          className="sm:col-span-2"
        >
          <input
            type="password"
            value={form.password}
            onChange={(event) => update('password', event.target.value)}
            required={!editing}
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
            className={inputClass}
          />
        </Field>
        <Field label="Divisi (opsional)">
          <input
            value={form.department}
            onChange={(event) => update('department', event.target.value)}
            maxLength={100}
            className={inputClass}
          />
        </Field>
        <Field label="Jabatan (opsional)">
          <input
            value={form.position}
            onChange={(event) => update('position', event.target.value)}
            maxLength={100}
            className={inputClass}
          />
        </Field>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-60"
        >
          {submitting ? 'Menyimpan…' : 'Simpan'}
        </button>
      </div>
    </form>
  )
}

function toCreate(form: FormState): CreateEmployeeInput {
  return {
    nik: form.nik,
    name: form.name,
    email: form.email,
    password: form.password,
    department: form.department || undefined,
    position: form.position || undefined,
  }
}

function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.status === 409
      ? `${error.message}. Periksa kembali NIK dan email.`
      : error.message
  }
  return 'Tidak bisa menyimpan data. Coba lagi.'
}

const inputClass =
  'mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none'

function Field({
  label,
  required,
  className,
  children,
}: {
  label: string
  required?: boolean
  className?: string
  children: ReactNode
}) {
  return (
    <label className={`block text-sm font-medium text-slate-700 ${className ?? ''}`}>
      {label}
      {required && <span className="text-red-600"> *</span>}
      {children}
    </label>
  )
}
