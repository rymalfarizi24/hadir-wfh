import {
  ArrowUpRight,
  CalendarCheck,
  ClockArrowDown,
  RefreshCw,
  UserRoundCheck,
  UserRoundX,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { EmptyState, FormError } from '../components/Feedback'
import { Badge } from '../components/ui/badge'
import { Button, ButtonLink } from '../components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '../components/ui/card'
import { Progress } from '../components/ui/progress'
import { Skeleton } from '../components/ui/skeleton'
import { isSessionExpired, userMessage } from '../lib/errors'
import { formatTodayWib, wibGreeting } from '../lib/format'
import { getDashboard, type DashboardView } from '../lib/monitoring'

export function DashboardPage() {
  const { user } = useAuth()
  const [data, setData] = useState<DashboardView | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    getDashboard()
      .then((view) => {
        if (!cancelled) {
          setData(view)
          setError(null)
        }
      })
      .catch((caught: unknown) => {
        // An expired session redirects from the auth provider; no banner.
        if (!cancelled && !isSessionExpired(caught)) {
          setError(
            userMessage(caught, 'Tidak bisa memuat ringkasan. Coba lagi.'),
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

  async function refresh() {
    setLoading(true)
    try {
      setData(await getDashboard())
      setError(null)
    } catch (caught) {
      if (!isSessionExpired(caught)) {
        setError(
          userMessage(caught, 'Tidak bisa memuat ringkasan. Coba lagi.'),
        )
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold sm:text-2xl">
            {wibGreeting()}, {user?.name.split(' ')[0]}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {formatTodayWib()} · ringkasan kehadiran karyawan hari ini.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={() => void refresh()}>
          <RefreshCw className={loading ? 'animate-spin' : undefined} />
          Muat ulang
        </Button>
      </div>

      {error && <FormError>{error}</FormError>}

      {!data && loading && <DashboardSkeleton />}

      {data && (
        <>
          <section
            aria-label="Ringkasan hari ini"
            className="grid gap-4 sm:grid-cols-3"
          >
            <StatCard
              label="Hadir hari ini"
              value={data.present}
              caption={`dari ${data.totalActiveEmployees} karyawan aktif`}
              tone="primary"
              icon={<UserRoundCheck aria-hidden="true" />}
            />
            <StatCard
              label="Belum absen"
              value={data.notCheckedIn}
              caption={
                data.notCheckedIn === 0
                  ? 'semua sudah absen masuk'
                  : 'belum absen masuk'
              }
              tone="warning"
              icon={<UserRoundX aria-hidden="true" />}
            />
            <StatCard
              label="Sudah pulang"
              value={data.checkedOut}
              caption="sudah absen pulang"
              tone="neutral"
              icon={<ClockArrowDown aria-hidden="true" />}
            />
          </section>

          <section className="grid gap-4 lg:grid-cols-5">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Persentase kehadiran</CardTitle>
              </CardHeader>
              <CardContent className="pt-2">
                <p className="text-4xl font-semibold tracking-tight">
                  {data.attendanceRate}%
                </p>
                <Progress
                  className="mt-4"
                  value={data.attendanceRate}
                  label="Persentase kehadiran hari ini"
                />
                <dl className="mt-4 space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="flex items-center gap-2 text-muted-foreground">
                      <span className="size-2 rounded-full bg-primary" />
                      Sudah absen masuk
                    </dt>
                    <dd className="font-medium">{data.present}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="flex items-center gap-2 text-muted-foreground">
                      <span className="size-2 rounded-full bg-warning" />
                      Belum absen
                    </dt>
                    <dd className="font-medium">{data.notCheckedIn}</dd>
                  </div>
                </dl>
                <p className="mt-4 text-xs text-muted-foreground">
                  Hanya karyawan aktif yang dihitung; akun HRD tidak termasuk.
                </p>
              </CardContent>
            </Card>

            <Card className="lg:col-span-3">
              <CardHeader className="items-center">
                <CardTitle className="flex items-center gap-2">
                  <CalendarCheck className="size-4 text-muted-foreground" aria-hidden="true" />
                  Belum absen hari ini
                  {data.notCheckedIn > 0 && (
                    <Badge variant="warning">{data.notCheckedIn}</Badge>
                  )}
                </CardTitle>
                <ButtonLink variant="ghost" size="sm">
                  <Link to="/monitoring">
                    Lihat monitoring
                    <ArrowUpRight />
                  </Link>
                </ButtonLink>
              </CardHeader>
              <CardContent className="pt-3">
                {data.absentees.length === 0 ? (
                  <EmptyState>
                    Semua karyawan aktif sudah absen masuk. 🎉
                  </EmptyState>
                ) : (
                  <ul className="divide-y divide-border">
                    {data.absentees.map((employee) => (
                      <li
                        key={employee.id}
                        className="flex items-center gap-3 py-3 first:pt-0 last:pb-0"
                      >
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold text-muted-foreground">
                          {initials(employee.name)}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">
                            {employee.name}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {employee.nik}
                            {employee.department ? ` · ${employee.department}` : ''}
                          </p>
                        </div>
                        <Badge variant="warning">Belum absen</Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </section>
        </>
      )}
    </div>
  )
}

function StatCard({
  label,
  value,
  caption,
  tone,
  icon,
}: {
  label: string
  value: number
  caption: string
  tone: 'primary' | 'warning' | 'neutral'
  icon: React.ReactNode
}) {
  const toneClass = {
    primary: 'bg-primary-soft text-primary [&_svg]:size-5',
    warning: 'bg-warning-soft text-warning [&_svg]:size-5',
    neutral: 'bg-muted text-muted-foreground [&_svg]:size-5',
  }[tone]

  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <span
            className={`flex size-9 items-center justify-center rounded-lg ${toneClass}`}
          >
            {icon}
          </span>
        </div>
        <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">
          {value}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">{caption}</p>
      </CardContent>
    </Card>
  )
}

function DashboardSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Memuat ringkasan">
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <Card key={index}>
            <CardContent className="space-y-3 p-5">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-12" />
              <Skeleton className="h-3 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-5">
        <Skeleton className="h-64 lg:col-span-2" />
        <Skeleton className="h-64 lg:col-span-3" />
      </div>
    </div>
  )
}

function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}
