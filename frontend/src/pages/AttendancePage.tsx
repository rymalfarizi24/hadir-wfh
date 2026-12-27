import type { Role } from '../auth/types'
import { useAuth } from '../auth/useAuth'
import { PagePlaceholder } from '../components/PagePlaceholder'

export function AttendancePage() {
  const { user } = useAuth()

  // HRD signs in to monitor; clocking in is an employee action.
  if (user?.role === 'HRD') {
    return (
      <PagePlaceholder
        title="Selamat datang"
        description="Gunakan menu Data karyawan dan Monitoring untuk mengelola absensi."
      />
    )
  }

  return (
    <PagePlaceholder
      title="Absensi hari ini"
      description="Unggah foto, lalu absen masuk atau pulang. Fitur ini ada di tahap berikutnya."
    >
      <span className="text-sm">
        Masuk sebagai {user?.name} ({roleLabel(user?.role)}).
      </span>
    </PagePlaceholder>
  )
}

function roleLabel(role: Role | undefined) {
  return role === 'HRD' ? 'HRD' : 'Karyawan'
}
