import { LoaderCircle } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { toast } from 'sonner'
import { isSessionExpired, userMessage } from '../lib/errors'
import {
  createEmployee,
  updateEmployee,
  type CreateEmployeeInput,
  type Employee,
} from '../lib/employees'
import { FormError } from './Feedback'
import { Button } from './ui/button'
import { DialogClose } from './ui/dialog'
import { Input } from './ui/input'
import { Label } from './ui/label'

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

    const resettingPassword = editing && form.password.length > 0
    const pending = toast.loading(
      editing ? 'Menyimpan perubahan…' : 'Menambah karyawan…',
    )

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

      if (editing) {
        toast.success(
          resettingPassword ? 'Password direset' : 'Karyawan diperbarui',
          {
            id: pending,
            description: resettingPassword
              ? `Data ${saved.name} dan password barunya sudah tersimpan.`
              : `Perubahan data ${saved.name} sudah tersimpan.`,
          },
        )
      } else {
        toast.success('Karyawan ditambahkan', {
          id: pending,
          description: `${saved.name} (${saved.nik}) bisa login dengan password awal yang diisi.`,
        })
      }
    } catch (caught) {
      // An expired session is handled once, by the auth provider.
      if (isSessionExpired(caught)) {
        toast.dismiss(pending)
        return
      }

      const reason = userMessage(caught, 'Tidak bisa menyimpan data. Coba lagi.')
      setError(reason)
      toast.error(editing ? 'Gagal menyimpan perubahan' : 'Gagal menambah karyawan', {
        id: pending,
        description: reason,
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <FormError>{error}</FormError>}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="employee-nik">
            NIK <span className="text-destructive">*</span>
          </Label>
          <Input
            id="employee-nik"
            value={form.nik}
            onChange={(event) => update('nik', event.target.value)}
            required
            maxLength={30}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="employee-name">
            Nama <span className="text-destructive">*</span>
          </Label>
          <Input
            id="employee-name"
            value={form.name}
            onChange={(event) => update('name', event.target.value)}
            required
            maxLength={100}
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="employee-email">
            Email <span className="text-destructive">*</span>
          </Label>
          <Input
            id="employee-email"
            type="email"
            value={form.email}
            onChange={(event) => update('email', event.target.value)}
            required
            autoComplete="off"
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="employee-password">
            {editing ? 'Password baru (kosongkan bila tetap)' : 'Password awal'}
            {!editing && <span className="text-destructive"> *</span>}
          </Label>
          <Input
            id="employee-password"
            type="password"
            value={form.password}
            onChange={(event) => update('password', event.target.value)}
            required={!editing}
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="employee-department">Divisi (opsional)</Label>
          <Input
            id="employee-department"
            value={form.department}
            onChange={(event) => update('department', event.target.value)}
            maxLength={100}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="employee-position">Jabatan (opsional)</Label>
          <Input
            id="employee-position"
            value={form.position}
            onChange={(event) => update('position', event.target.value)}
            maxLength={100}
          />
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <DialogClose asChild>
          <Button type="button" variant="secondary" onClick={onCancel}>
            Batal
          </Button>
        </DialogClose>
        <Button type="submit" disabled={submitting}>
          {submitting && <LoaderCircle className="animate-spin" />}
          {submitting ? 'Menyimpan…' : 'Simpan'}
        </Button>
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

