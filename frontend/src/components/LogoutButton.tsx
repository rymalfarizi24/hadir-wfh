import { LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth'
import { toastFailure, toastSuccess } from '../lib/feedback'
import { userMessage } from '../lib/errors'

/** Ends the session, then reports it; the guard does the redirect. */
export function LogoutButton({
  className,
  children,
  showLabel = true,
}: {
  className?: string
  children?: React.ReactNode
  showLabel?: boolean
}) {
  const { logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    try {
      await logout()
      toastSuccess('Berhasil keluar', 'Sampai jumpa lagi.')
      navigate('/login', { replace: true })
    } catch (error) {
      toastFailure(
        'Gagal keluar',
        userMessage(error, 'Tidak bisa keluar. Coba lagi.'),
        error,
      )
    }
  }

  return (
    <button type="button" onClick={() => void handleLogout()} className={className}>
      <LogOut className="size-4" aria-hidden="true" />
      {showLabel ? <span>{children ?? 'Keluar'}</span> : <span className="sr-only">Keluar</span>}
    </button>
  )
}
