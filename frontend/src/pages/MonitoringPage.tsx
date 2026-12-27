import { useEffect, useMemo, useState } from 'react'
import { PhotoViewer } from '../components/PhotoViewer'
import { ApiError } from '../lib/api'
import { formatDateKey, formatWibTime, wibToday } from '../lib/format'
import { getMonitoring, type AttendanceCell, type MonitoringView } from '../lib/monitoring'
import { listEmployees, type Employee } from '../lib/employees'

export function MonitoringPage() {
  const [date, setDate] = useState(wibToday())
  const [employeeId, setEmployeeId] = useState('')
  const [view, setView] = useState<MonitoringView | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [employees, setEmployees] = useState<Employee[]>([])
  const [viewing, setViewing] = useState<{
    cell: AttendanceCell
    employeeName: string
    type: 'IN' | 'OUT'
  } | null>(null)

  // The employee filter uses the HRD-only employee list.
  useEffect(() => {
    listEmployees('')
      .then(setEmployees)
      .catch(() => setEmployees([]))
  }, [])

  useEffect(() => {
    let cancelled = false
    const timer = setTimeout(() => {
      setLoading(true)
      getMonitoring(date, employeeId ? Number(employeeId) : undefined)
        .then((result) => {
          if (!cancelled) {
            setView(result)
            setError(null)
          }
        })
        .catch((caught: unknown) => {
          if (!cancelled) setError(message(caught))
        })
        .finally(() => {
          if (!cancelled) setLoading(false)
        })
    }, 150)

    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [date, employeeId])

  const employeesById = useMemo(
    () => new Map(employees.map((employee) => [employee.id, employee])),
    [employees],
  )

  return (
    <section>
      <h1 className="text-2xl font-semibold text-slate-900">Monitoring absensi</h1>
      <p className="mt-1 text-slate-600">
        {formatDateKey(date)} · hanya lihat, data absensi tidak bisa diubah.
      </p>

      <div className="mt-6 flex flex-wrap items-end gap-4">
        <label className="text-sm font-medium text-slate-700">
          Tanggal
          <input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="mt-1 block rounded-md border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
          />
        </label>

        <label className="text-sm font-medium text-slate-700">
          Karyawan
          <select
            value={employeeId}
            onChange={(event) => setEmployeeId(event.target.value)}
            className="mt-1 block min-w-52 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none"
          >
            <option value="">Semua karyawan</option>
            {employees.map((employee) => (
              <option key={employee.id} value={employee.id}>
                {employee.name} — {employee.nik}
                {employee.isActive ? '' : ' (nonaktif)'}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={() => {
            setDate(wibToday())
            setEmployeeId('')
          }}
          className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
        >
          Hari ini
        </button>
      </div>

      {view && !loading && (
        <div className="mt-4 flex flex-wrap gap-2 text-sm text-slate-600">
          <span className="rounded-full bg-white px-3 py-1 shadow-sm ring-1 ring-slate-200">
            {view.summary.employees} karyawan hadir
          </span>
          <span className="rounded-full bg-white px-3 py-1 shadow-sm ring-1 ring-slate-200">
            Masuk: {view.summary.checkedIn}
          </span>
          <span className="rounded-full bg-white px-3 py-1 shadow-sm ring-1 ring-slate-200">
            Pulang: {view.summary.checkedOut}
          </span>
        </div>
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
              <th className="px-4 py-3">Karyawan</th>
              <th className="px-4 py-3">Divisi</th>
              <th className="px-4 py-3">Absen masuk</th>
              <th className="px-4 py-3">Absen pulang</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading && !view && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                  Memuat…
                </td>
              </tr>
            )}
            {!loading && view?.rows.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                  Tidak ada absensi pada tanggal ini.
                </td>
              </tr>
            )}
            {view?.rows.map((row) => {
              const employee = employeesById.get(row.employeeId)

              return (
                <tr key={row.employeeId}>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{row.name}</div>
                    <div className="font-mono text-xs text-slate-500">{row.nik}</div>
                    {employee && !employee.isActive && (
                      <span className="mt-1 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-500">
                        Nonaktif
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">{row.department ?? '—'}</td>
                  <td className="px-4 py-3">
                    <Cell
                      cell={row.checkIn}
                      onView={() =>
                        row.checkIn &&
                        setViewing({
                          cell: row.checkIn,
                          employeeName: row.name,
                          type: 'IN',
                        })
                      }
                    />
                  </td>
                  <td className="px-4 py-3">
                    <Cell
                      cell={row.checkOut}
                      onView={() =>
                        row.checkOut &&
                        setViewing({
                          cell: row.checkOut,
                          employeeName: row.name,
                          type: 'OUT',
                        })
                      }
                    />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {viewing && (
        <PhotoViewer
          src={viewing.cell.photoUrl}
          title={`Foto ${viewing.type === 'IN' ? 'masuk' : 'pulang'} — ${viewing.employeeName}, ${formatDateKey(date)}`}
          onClose={() => setViewing(null)}
        />
      )}
    </section>
  )
}

function Cell({ cell, onView }: { cell: AttendanceCell | null; onView: () => void }) {
  if (!cell) return <span className="text-slate-400">—</span>

  return (
    <div className="flex items-center gap-2">
      <span className="font-medium text-slate-900">{formatWibTime(cell.submittedAt)}</span>
      <button
        type="button"
        onClick={onView}
        className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
      >
        Foto
      </button>
    </div>
  )
}

function message(error: unknown): string {
  if (error instanceof ApiError) return error.message
  return 'Tidak bisa memuat data monitoring. Coba lagi.'
}
