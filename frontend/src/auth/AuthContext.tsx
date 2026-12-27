import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ApiError, apiRequest, setSessionExpiredHandler } from '../lib/api'
import { AuthContext } from './context'
import type { User } from './types'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  // A burst of parallel 401s must still cost the user one redirect and one toast.
  const expiring = useRef(false)

  useEffect(() => {
    let cancelled = false

    apiRequest<User>('/auth/me')
      .then((me) => {
        if (!cancelled) setUser(me)
      })
      .catch((error: unknown) => {
        // 401 is the normal signed-out state; anything else is a real error.
        if (!cancelled && !(error instanceof ApiError && error.status === 401)) {
          console.error(error)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    setSessionExpiredHandler(() => {
      if (expiring.current) return
      expiring.current = true

      setUser(null)
      toast.error('Sesi berakhir', {
        description: 'Silakan masuk kembali untuk melanjutkan.',
      })
      navigate('/login', { replace: true })

      // Allow a later session to expire on its own once this one has ended.
      window.setTimeout(() => {
        expiring.current = false
      }, 2000)
    })

    return () => setSessionExpiredHandler(null)
  }, [navigate])

  const login = useCallback(async (email: string, password: string) => {
    const response = await apiRequest<{ user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    setUser(response.user)
    expiring.current = false
    return response.user
  }, [])

  const logout = useCallback(async () => {
    await apiRequest<void>('/auth/logout', { method: 'POST' })
    setUser(null)
    expiring.current = false
  }, [])

  const value = useMemo(
    () => ({ user, loading, login, logout }),
    [user, loading, login, logout],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
