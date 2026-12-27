import { useEffect, useMemo, useState } from 'react'
import { PhotoViewer } from '../components/PhotoViewer'
import { ApiError } from '../lib/api'
import { getMyHistory, type AttendanceEntry } from '../lib/attendance'

interface DayGroup {
  workDate: string
  checkIn: AttendanceEntry | null
  checkOut: AttendanceEntry | null
}

export function HistoryPage() {
  const [rows, setRows] = useState<AttendanceEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [viewing, setViewing] = useState<AttendanceEntry | null>(null)

  useEffect(() => {
    let cancelled = false

    getMyHistory()
      .then((history) => {
        if (!cancelled) {
          setRows(history)
          setError(null)
        }
      })
      .catch((caught: unknown) => {
        if (!cancelled) {
          setError(
            caught instanceof ApiError
              ? caught.message
              : 'Tidak bisa memuat riwayat. Coba lagi.',
          )
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const days = useMemo(() => groupByDay(rows), [rows])

  return (
    <section>
      <h1 className="text-2xl font-semibold text-slate-900">Riwayat absensi</h1>
      <p className="mt-1 text-slate-600">
        Absensi Anda sendiri, terbaru di atas.
      </p>

      {error && (
        <p role="alert" className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading && <p className="mt-6 text-slate-500">Memuat…</p>}

      {!loading && !error && days.length === 0 && (
        <div className="mt-6 rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
          Belum ada absensi.
        </div>
      )}

      {days.length > 0 && (
        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Masuk</th>
                <th className="px-4 py-3">Pulang</th>
                <th className="px-4 py-3 text-right">Foto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {days.map((day) => (
                <tr key={day.workDate}>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {formatDate(day.workDate)}
                  </td>
                  <td className="px-4 py-3">{day.checkIn ? formatTime(day.checkIn.submittedAt) : '—'}</td>
                  <td className="px-4 py-3">{day.checkOut ? formatTime(day.checkOut.submittedAt) : '—'}</td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {day.checkIn && (
                        <button
                          type="button"
                          onClick={() => setViewing(day.checkIn)}
                          className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          Foto masuk
                        </button>
                      )}
                      {day.checkOut && (
                        <button
                          type="button"
                          onClick={() => setViewing(day.checkOut)}
                          className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          Foto pulang
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {viewing && (
        <PhotoViewer
          src={viewing.photoUrl}
          title={`Foto ${viewing.type === 'IN' ? 'masuk' : 'pulang'} ${formatDate(viewing.workDate)}`}
          onClose={() => setViewing(null)}
        />
      )}
    </section>
  )
}

function groupByDay(rows: AttendanceEntry[]): DayGroup[] {
  const days = new Map<string, DayGroup>()

  for (const row of rows) {
    const day = days.get(row.workDate) ?? {
      workDate: row.workDate,
      checkIn: null,
      checkOut: null,
    }
    if (row.type === 'IN') day.checkIn = row
    else day.checkOut = row
    days.set(row.workDate, day)
  }

  return [...days.values()].sort((a, b) => b.workDate.localeCompare(a.workDate))
}

function formatDate(key: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${key}T00:00:00.000Z`))
}

function formatTime(iso: string): string {
  return new Intl.DateTimeFormat('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(iso))
}
