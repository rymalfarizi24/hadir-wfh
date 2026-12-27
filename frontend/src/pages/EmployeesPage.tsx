import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../auth/useAuth'
import { EmployeeForm } from '../components/EmployeeForm'
import { Modal } from '../components/Modal'
import { ApiError } from '../lib/api'
import {
  listEmployees,
  updateEmployee,
  type Employee,
} from '../lib/employees'

export function EmployeesPage() {
  const { user } = useAuth()
  const [employees, setEmployees] = useState<Employee[]>([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [dialog, setDialog] = useState<{ mode: 'create' } | { mode: 'edit'; employee: Employee } | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    // Debounced so typing in the search box does not query on every key.
    const timer = setTimeout(() => {
      setLoading(true)
      listEmployees(search)
        .then((rows) => {
          if (!cancelled) {
            setEmployees(rows)
            setError(null)
          }
        })
        .catch((caught: unknown) => {
          if (!cancelled) setError(message(caught))
        })
        .finally(() => {
          if (!cancelled) setLoading(false)
        })
    }, 250)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [search])

  const activeCount = useMemo(
    () => employees.filter((employee) => employee.isActive).length,
    [employees],
  )

  function handleSaved(saved: Employee) {
    setEmployees((current) => {
      const exists = current.some((row) => row.id === saved.id)
      return exists
        ? current.map((row) => (row.id === saved.id ? saved : row))
        : [...current, saved].sort((a, b) =>
            a.name.localeCompare(b.name, 'id'),
          )
    })
    setDialog(null)
  }

  async function toggleActive(employee: Employee) {
    setActionError(null)

    try {
      const saved = await updateEmployee(employee.id, {
        isActive: !employee.isActive,
      })
      handleSaved(saved)
    } catch (caught) {
      setActionError(message(caught))
    }
  }

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Data karyawan</h1>
          <p className="mt-1 text-slate-600">
            {employees.length} karyawan, {activeCount} aktif.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setDialog({ mode: 'create' })}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Tambah karyawan
        </button>
      </div>

      <div className="mt-6">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Cari nama atau NIK"
          aria-label="Cari nama atau NIK"
          className="w-full max-w-sm rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
        />
      </div>

      {actionError && (
        <p role="alert" className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {actionError}
        </p>
      )}
      {error && (
        <p role="alert" className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">NIK</th>
              <th className="px-4 py-3">Nama</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Divisi</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading && employees.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  Memuat…
                </td>
              </tr>
            )}
            {!loading && employees.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  Tidak ada karyawan yang cocok.
                </td>
              </tr>
            )}
            {employees.map((employee) => (
              <tr key={employee.id} className={employee.isActive ? '' : 'text-slate-400'}>
                <td className="px-4 py-3 font-mono text-xs">{employee.nik}</td>
                <td className="px-4 py-3">
                  {employee.name}
                  {employee.role === 'HRD' && (
                    <span className="ml-2 rounded bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-600">
                      HRD
                    </span>
                  )}
                </td>
                <td className="px-4 py-3">{employee.email}</td>
                <td className="px-4 py-3">{employee.department ?? '—'}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      employee.isActive
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {employee.isActive ? 'Aktif' : 'Nonaktif'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setDialog({ mode: 'edit', employee })}
                      className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                    >
                      Ubah
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleActive(employee)}
                      disabled={employee.id === user?.id}
                      title={
                        employee.id === user?.id
                          ? 'Tidak bisa menonaktifkan akun sendiri'
                          : undefined
                      }
                      className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      {employee.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {dialog?.mode === 'create' && (
        <Modal title="Tambah karyawan" onClose={() => setDialog(null)}>
          <EmployeeForm onSaved={handleSaved} onCancel={() => setDialog(null)} />
        </Modal>
      )}

      {dialog?.mode === 'edit' && (
        <Modal title={`Ubah ${dialog.employee.name}`} onClose={() => setDialog(null)}>
          <EmployeeForm
            employee={dialog.employee}
            onSaved={handleSaved}
            onCancel={() => setDialog(null)}
          />
        </Modal>
      )}
    </section>
  )
}

function message(error: unknown): string {
  if (error instanceof ApiError) return error.message
  return 'Tidak bisa memuat data. Coba lagi.'
}
