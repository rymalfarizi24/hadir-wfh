import { Image as ImageIcon, LoaderCircle } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { EmptyState, FormError } from '../components/Feedback'
import { PhotoViewer } from '../components/PhotoViewer'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import {
  Card,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui'
import { getMyHistory, type AttendanceEntry } from '../lib/attendance'
import { isSessionExpired, userMessage } from '../lib/errors'
import { formatDateKey, formatWibTime } from '../lib/format'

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
        if (!cancelled && !isSessionExpired(caught)) {
          setError(userMessage(caught, 'Tidak bisa memuat riwayat. Coba lagi.'))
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
    <div className="space-y-5 md:space-y-6">
      <div>
        <h1 className="text-xl font-semibold sm:text-2xl">Riwayat absensi</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Absensi Anda sendiri, terbaru di atas.
        </p>
      </div>

      {error && <FormError>{error}</FormError>}

      {loading && (
        <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted-foreground">
          <LoaderCircle className="size-4 animate-spin" />
          Memuat…
        </div>
      )}

      {!loading && !error && days.length === 0 && (
        <EmptyState>Belum ada absensi.</EmptyState>
      )}

      {days.length > 0 && (
        <>
          {/* Phones: one card per day, no cramped columns. */}
          <ul className="space-y-3 md:hidden">
            {days.map((day) => (
              <li key={day.workDate}>
                <Card className="p-4">
                  <p className="font-medium">
                    {formatDateKey(day.workDate, 'short')}
                  </p>

                  <div className="mt-3 space-y-2">
                    <DayRow label="Masuk" entry={day.checkIn} />
                    <DayRow label="Pulang" entry={day.checkOut} />
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {day.checkIn && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setViewing(day.checkIn)}
                      >
                        <ImageIcon />
                        Foto masuk
                      </Button>
                    )}
                    {day.checkOut && (
                      <Button
                        variant="secondary"
                        size="sm"
                        onClick={() => setViewing(day.checkOut)}
                      >
                        <ImageIcon />
                        Foto pulang
                      </Button>
                    )}
                  </div>
                </Card>
              </li>
            ))}
          </ul>

          {/* Tablets and up: the same data as a table. */}
          <Card className="hidden overflow-hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tanggal</TableHead>
                  <TableHead>Masuk</TableHead>
                  <TableHead>Pulang</TableHead>
                  <TableHead className="text-right">Foto</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {days.map((day) => (
                  <TableRow key={day.workDate}>
                    <TableCell className="font-medium">
                      {formatDateKey(day.workDate, 'short')}
                    </TableCell>
                    <TableCell>
                      <TimeCell entry={day.checkIn} />
                    </TableCell>
                    <TableCell>
                      <TimeCell entry={day.checkOut} />
                    </TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-2">
                        {day.checkIn && (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setViewing(day.checkIn)}
                          >
                            <ImageIcon />
                            Masuk
                          </Button>
                        )}
                        {day.checkOut && (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setViewing(day.checkOut)}
                          >
                            <ImageIcon />
                            Pulang
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </>
      )}

      {viewing && (
        <PhotoViewer
          src={viewing.photoUrl}
          title={`Foto ${viewing.type === 'IN' ? 'masuk' : 'pulang'} ${formatDateKey(viewing.workDate)}`}
          onClose={() => setViewing(null)}
        />
      )}
    </div>
  )
}

function DayRow({
  label,
  entry,
}: {
  label: string
  entry: AttendanceEntry | null
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg bg-muted/60 px-3 py-2">
      <span className="text-sm text-muted-foreground">{label}</span>
      <TimeCell entry={entry} />
    </div>
  )
}

function TimeCell({ entry }: { entry: AttendanceEntry | null }) {
  if (!entry) return <span className="text-muted-foreground">—</span>

  return (
    <span className="inline-flex items-center gap-2">
      <span className="tabular-nums">{formatWibTime(entry.submittedAt)}</span>
      <Badge variant={entry.type === 'IN' ? 'success' : 'neutral'}>
        {entry.type === 'IN' ? 'Masuk' : 'Pulang'}
      </Badge>
    </span>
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
