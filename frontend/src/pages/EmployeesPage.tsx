import {
  LoaderCircle,
  Pencil,
  Plus,
  Power,
  Search,
  UserCheck,
  UserX,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../auth/useAuth'
import { EmployeeForm } from '../components/EmployeeForm'
import { EmptyState, FormError } from '../components/Feedback'
import { Modal } from '../components/Modal'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Card, Input } from '../components/ui'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui'
import { toast } from 'sonner'
import { isSessionExpired, userMessage } from '../lib/errors'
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
  const [dialog, setDialog] =
    useState<{ mode: 'create' } | { mode: 'edit'; employee: Employee } | null>(
      null,
    )
  const [actionError, setActionError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<number | null>(null)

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
        : [...current, saved].sort((a, b) => a.name.localeCompare(b.name, 'id'))
    })
    setDialog(null)
  }

  async function toggleActive(employee: Employee) {
    setActionError(null)
    setBusyId(employee.id)

    const activating = !employee.isActive
    const action = activating ? 'Mengaktifkan' : 'Menonaktifkan'
    const pending = toast.loading(`${action} ${employee.name}…`)

    try {
      const saved = await updateEmployee(employee.id, {
        isActive: activating,
      })
      handleSaved(saved)
      toast.success(
        activating ? 'Akun diaktifkan' : 'Akun dinonaktifkan',
        {
          id: pending,
          description: `${saved.name} ${activating ? 'sekarang bisa login.' : 'tidak bisa login sampai diaktifkan lagi.'}`,
        },
      )
    } catch (caught) {
      if (isSessionExpired(caught)) {
        toast.dismiss(pending)
        return
      }

      const reason = userMessage(caught, `Tidak bisa ${action.toLowerCase()} akun. Coba lagi.`)
      setActionError(reason)
      toast.error(`${action} gagal`, { id: pending, description: reason })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold sm:text-2xl">Data karyawan</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {employees.length} karyawan, {activeCount} aktif.
          </p>
        </div>
        <Button onClick={() => setDialog({ mode: 'create' })}>
          <Plus />
          Tambah karyawan
        </Button>
      </div>

      <div className="relative max-w-sm">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Cari nama atau NIK"
          aria-label="Cari nama atau NIK"
          className="pl-9"
        />
      </div>

      {actionError && <FormError>{actionError}</FormError>}
      {error && <FormError>{error}</FormError>}

      <Card className="overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>NIK</TableHead>
              <TableHead>Nama</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Divisi</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && employees.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
                  <span className="inline-flex items-center gap-2">
                    <LoaderCircle className="size-4 animate-spin" />
                    Memuat…
                  </span>
                </TableCell>
              </TableRow>
            )}
            {!loading && employees.length === 0 && (
              <TableRow>
                <TableCell colSpan={6} className="p-0">
                  <EmptyState className="m-4">
                    Tidak ada karyawan yang cocok.
                  </EmptyState>
                </TableCell>
              </TableRow>
            )}
            {employees.map((employee) => (
              <TableRow
                key={employee.id}
                className={employee.isActive ? undefined : 'text-muted-foreground'}
              >
                <TableCell className="font-mono text-xs">{employee.nik}</TableCell>
                <TableCell>
                  <span className="font-medium text-foreground">
                    {employee.name}
                  </span>
                  {employee.role === 'HRD' && (
                    <Badge className="ml-2" variant="outline">
                      HRD
                    </Badge>
                  )}
                </TableCell>
                <TableCell>{employee.email}</TableCell>
                <TableCell>{employee.department ?? '—'}</TableCell>
                <TableCell>
                  {employee.isActive ? (
                    <Badge variant="success">
                      <UserCheck />
                      Aktif
                    </Badge>
                  ) : (
                    <Badge variant="neutral">
                      <UserX />
                      Nonaktif
                    </Badge>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setDialog({ mode: 'edit', employee })}
                    >
                      <Pencil />
                      Ubah
                    </Button>
                    <Button
                      variant={employee.isActive ? 'destructive' : 'secondary'}
                      size="sm"
                      onClick={() => void toggleActive(employee)}
                      disabled={employee.id === user?.id || busyId === employee.id}
                      title={
                        employee.id === user?.id
                          ? 'Tidak bisa menonaktifkan akun sendiri'
                          : undefined
                      }
                    >
                      {busyId === employee.id ? (
                        <LoaderCircle className="animate-spin" />
                      ) : (
                        <Power />
                      )}
                      {employee.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {dialog?.mode === 'create' && (
        <Modal title="Tambah karyawan" onClose={() => setDialog(null)}>
          <EmployeeForm onSaved={handleSaved} onCancel={() => setDialog(null)} />
        </Modal>
      )}

      {dialog?.mode === 'edit' && (
        <Modal
          title={`Ubah ${dialog.employee.name}`}
          onClose={() => setDialog(null)}
        >
          <EmployeeForm
            employee={dialog.employee}
            onSaved={handleSaved}
            onCancel={() => setDialog(null)}
          />
        </Modal>
      )}
    </div>
  )
}

function message(error: unknown): string {
  return userMessage(error, 'Tidak bisa memuat data. Coba lagi.')
}
