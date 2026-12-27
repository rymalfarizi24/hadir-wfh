import { Navigate, Outlet, useLocation } from 'react-router-dom'
import type { Role } from '../auth/types'
import { useAuth } from '../auth/useAuth'

/**
 * Client-side guard for routing only. The server enforces every rule again;
 * this just keeps the wrong page from rendering for a moment.
 */
export function ProtectedRoute({ role }: { role?: Role }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-500">
        Memuat…
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (role && user.role !== role) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
