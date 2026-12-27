import { LoaderCircle } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { homeFor } from '../auth/types'
import { useAuth } from '../auth/useAuth'
import { FormError } from '../components/Feedback'
import { Button } from '../components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '../components/ui/card'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { toast } from 'sonner'
import { ApiError } from '../lib/api'
import { userMessage } from '../lib/errors'
import { toastSuccess } from '../lib/feedback'

export function LoginPage() {
  const { user, login } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (user) {
    const from = (location.state as { from?: string } | null)?.from
    const target = from && from !== '/login' ? from : homeFor(user.role)
    return <Navigate to={target} replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      // On success `user` is set and the <Navigate> above takes over.
      const signedIn = await login(email, password)
      toastSuccess('Berhasil masuk', `Selamat datang, ${signedIn.name}.`)
    } catch (caught) {
      const message =
        caught instanceof ApiError && caught.status === 401
          ? 'Email atau password salah, atau akun tidak aktif.'
          : userMessage(caught, 'Tidak bisa masuk. Coba lagi.')

      // Shown inline as well: the user's eyes are on the form. A 401 here is
      // a wrong password, not an expired session, so it always toasts.
      setError(message)
      toast.error('Gagal masuk', { description: message })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-muted/50 px-4 py-10">
      <div className="mb-6 flex items-center gap-2">
        <span className="flex size-9 items-center justify-center rounded-lg bg-primary text-base font-bold text-primary-foreground">
          H
        </span>
        <span className="text-xl font-semibold">HadirWFH</span>
      </div>

      <Card className="w-full max-w-sm">
        <CardHeader>
          <div>
            <CardTitle>Masuk ke akun Anda</CardTitle>
            <CardDescription className="mt-1">
              Absensi WFH dengan bukti foto.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && <FormError>{error}</FormError>}

            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="username"
                placeholder="nama@perusahaan.com"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                autoComplete="current-password"
              />
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              disabled={submitting}
            >
              {submitting && <LoaderCircle className="animate-spin" />}
              {submitting ? 'Memproses…' : 'Masuk'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <p className="mt-6 text-xs text-muted-foreground">
        Akun dibuat oleh Admin HRD.
      </p>
    </div>
  )
}
