import { ClipboardList, LogOut, ScanFace } from 'lucide-react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import { cn } from '../../lib/utils'

const links = [
  { to: '/', label: 'Absensi', icon: ScanFace },
  { to: '/history', label: 'Riwayat', icon: ClipboardList },
]

/** One column, big touch targets, comfortable at 375px. */
export function EmployeeLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  if (!user) return null

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-dvh bg-muted/40">
      <header className="border-b border-border bg-background">
        <div className="mx-auto flex h-14 w-full max-w-xl items-center justify-between gap-3 px-4">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
              H
            </span>
            <span className="truncate font-semibold">HadirWFH</span>
          </div>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <LogOut className="size-4" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only">Keluar</span>
          </button>
        </div>
      </header>

      <main className="mx-auto w-full max-w-xl px-4 pt-5 pb-24">
        <Outlet />
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background pb-[env(safe-area-inset-bottom)]"
        aria-label="Navigasi utama"
      >
        <div className="mx-auto grid w-full max-w-xl grid-cols-2">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center gap-1 py-2.5 text-xs font-medium transition-colors',
                  isActive ? 'text-primary' : 'text-muted-foreground',
                )
              }
            >
              <link.icon className="size-5" aria-hidden="true" />
              {link.label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
