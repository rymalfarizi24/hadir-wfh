import { ClipboardList, ScanFace } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'
import { cn } from '../../lib/utils'
import { LogoutButton } from '../LogoutButton'

const links = [
  { to: '/', label: 'Absensi', icon: ScanFace },
  { to: '/history', label: 'Riwayat', icon: ClipboardList },
]

/**
 * One column with big touch targets on phones; from `md` the bottom tabs move
 * into the header so the page stays comfortable on tablets and desktops.
 */
export function EmployeeLayout() {
  const { user } = useAuth()

  if (!user) return null

  return (
    <div className="flex min-h-dvh flex-col bg-muted/40">
      <header className="border-b border-border bg-background md:sticky md:top-0 md:z-20 md:bg-background/95 md:backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-xl items-center justify-between gap-3 px-3 sm:px-4 md:h-16 md:max-w-2xl lg:max-w-3xl">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
              H
            </span>
            <span className="truncate font-semibold">HadirWFH</span>
          </div>

          <nav
            className="hidden items-center gap-1 md:flex"
            aria-label="Navigasi utama"
          >
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-muted text-foreground'
                      : 'text-muted-foreground hover:bg-muted/70 hover:text-foreground',
                  )
                }
              >
                <link.icon className="size-4" aria-hidden="true" />
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden max-w-40 truncate text-sm text-muted-foreground md:inline">
              {user.name}
            </span>
            <LogoutButton
              showLabel={false}
              className="flex items-center rounded-lg p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:hidden"
            >
              Keluar
            </LogoutButton>
            <LogoutButton className="hidden items-center gap-2 rounded-lg px-2.5 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:flex">
              Keluar
            </LogoutButton>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-xl flex-1 px-3 pt-5 pb-24 sm:px-4 md:max-w-2xl md:pt-8 md:pb-10 lg:max-w-3xl">
        <Outlet />
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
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
