import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { ApiError, apiRequest } from '../lib/api'
import { AuthContext } from './context'
import type { User } from './types'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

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

  const login = useCallback(async (email: string, password: string) => {
    const response = await apiRequest<{ user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    setUser(response.user)
    return response.user
  }, [])

  const logout = useCallback(async () => {
    await apiRequest<void>('/auth/logout', { method: 'POST' })
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, loading, login, logout }),
    [user, loading, login, logout],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
