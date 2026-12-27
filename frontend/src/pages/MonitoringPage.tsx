import {
  CalendarDays,
  Image as ImageIcon,
  LoaderCircle,
  RotateCcw,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { EmptyState, FormError } from '../components/Feedback'
import { PhotoViewer } from '../components/PhotoViewer'
import {
  Badge,
  Button,
  Card,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui'
import { listEmployees, type Employee } from '../lib/employees'
import { isSessionExpired, userMessage } from '../lib/errors'
import { formatDateKey, formatWibTime, wibToday } from '../lib/format'
import {
  getMonitoring,
  type AttendanceCell,
  type MonitoringView,
} from '../lib/monitoring'

const ALL_EMPLOYEES = 'all'

export function MonitoringPage() {
  const [date, setDate] = useState(wibToday())
  const [employeeId, setEmployeeId] = useState(ALL_EMPLOYEES)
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
      getMonitoring(
        date,
        employeeId === ALL_EMPLOYEES ? undefined : Number(employeeId),
      )
        .then((result) => {
          if (!cancelled) {
            setView(result)
            setError(null)
          }
        })
        .catch((caught: unknown) => {
          if (!cancelled && !isSessionExpired(caught)) {
            setError(message(caught))
          }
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
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold sm:text-2xl">Monitoring absensi</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {formatDateKey(date)} · hanya lihat, data absensi tidak bisa diubah.
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1.5">
          <label htmlFor="monitoring-date" className="text-sm font-medium">
            Tanggal
          </label>
          <div className="relative">
            <CalendarDays
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="monitoring-date"
              type="date"
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="w-44 pl-9"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="monitoring-employee" className="text-sm font-medium">
            Karyawan
          </label>
          <Select value={employeeId} onValueChange={setEmployeeId}>
            <SelectTrigger id="monitoring-employee" className="w-60">
              <SelectValue placeholder="Semua karyawan" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_EMPLOYEES}>Semua karyawan</SelectItem>
              {employees.map((employee) => (
                <SelectItem key={employee.id} value={String(employee.id)}>
                  {employee.name} — {employee.nik}
                  {employee.isActive ? '' : ' (nonaktif)'}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <Button
          variant="secondary"
          onClick={() => {
            setDate(wibToday())
            setEmployeeId(ALL_EMPLOYEES)
          }}
        >
          <RotateCcw />
          Hari ini
        </Button>
      </div>

      {view && !loading && view.rows.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">Hadir: {view.summary.employees}</Badge>
          <Badge variant="success">Masuk: {view.summary.checkedIn}</Badge>
          <Badge variant="neutral">Pulang: {view.summary.checkedOut}</Badge>
        </div>
      )}

      {error && <FormError>{error}</FormError>}

      {loading && !view && (
        <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
          <LoaderCircle className="size-4 animate-spin" />
          Memuat…
        </div>
      )}

      {!loading && view?.rows.length === 0 && (
        <EmptyState>Tidak ada absensi pada tanggal ini.</EmptyState>
      )}

      {view && view.rows.length > 0 && (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Karyawan</TableHead>
                <TableHead>Divisi</TableHead>
                <TableHead>Absen masuk</TableHead>
                <TableHead>Absen pulang</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {view.rows.map((row) => {
                const employee = employeesById.get(row.employeeId)

                return (
                  <TableRow key={row.employeeId}>
                    <TableCell>
                      <div className="font-medium text-foreground">{row.name}</div>
                      <div className="flex items-center gap-2 font-mono text-xs text-muted-foreground">
                        {row.nik}
                        {employee && !employee.isActive && (
                          <Badge variant="neutral">Nonaktif</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{row.department ?? '—'}</TableCell>
                    <TableCell>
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
                    </TableCell>
                    <TableCell>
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
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </Card>
      )}

      {viewing && (
        <PhotoViewer
          src={viewing.cell.photoUrl}
          title={`Foto ${viewing.type === 'IN' ? 'masuk' : 'pulang'} — ${viewing.employeeName}, ${formatDateKey(date)}`}
          onClose={() => setViewing(null)}
        />
      )}
    </div>
  )
}

function Cell({
  cell,
  onView,
}: {
  cell: AttendanceCell | null
  onView: () => void
}) {
  if (!cell) return <span className="text-muted-foreground">—</span>

  return (
    <div className="flex items-center gap-2">
      <span className="font-medium tabular-nums">
        {formatWibTime(cell.submittedAt)}
      </span>
      <Button
        variant="secondary"
        size="sm"
        onClick={onView}
        aria-label="Lihat foto"
      >
        <ImageIcon />
        Foto
      </Button>
    </div>
  )
}

function message(error: unknown): string {
  return userMessage(error, 'Tidak bisa memuat data monitoring. Coba lagi.')
}
