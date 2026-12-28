import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { UNAUTHORIZED_EVENT } from '@/services/api'
import * as authService from '@/services/authService'
import type { User } from '@/types'

interface AuthContextValue {
  user: User | null
  isAuthenticated: boolean
  /** True while the app is asking the server whether the session cookie is still valid */
  initializing: boolean
  login: (email: string, password: string, remember?: boolean) => Promise<void>
  logout: () => Promise<void>
  /** Invited member sets a password and is signed in */
  acceptInvite: (token: string, password: string) => Promise<void>
  /** New self-service account; signed in straight away */
  register: (input: authService.RegisterInput) => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

/**
 * REAL session: the server sets an HttpOnly cookie on login. The browser JavaScript never sees the token,
 * so nothing sensitive is kept in localStorage. On load we ask GET /api/auth/me who is signed in.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [initializing, setInitializing] = useState(true)

  useEffect(() => {
    let cancelled = false
    authService.getCurrentUser().then((u) => {
      if (!cancelled) {
        setUser(u)
        setInitializing(false)
      }
    })
    return () => {
      cancelled = true
    }
  }, [])

  // Any API call that comes back 401 (expired session) signs the user out locally.
  useEffect(() => {
    const onUnauthorized = () => setUser(null)
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized)
  }, [])

  // "Remember me" ON -> long-lived cookie. OFF -> a browser-session cookie.
  const login = useCallback(async (email: string, password: string, remember = true) => {
    setUser(await authService.login(email, password, remember))
  }, [])

  const acceptInvite = useCallback(async (token: string, password: string) => {
    setUser(await authService.acceptInvite(token, password))
  }, [])

  const register = useCallback(async (input: authService.RegisterInput) => {
    setUser(await authService.register(input))
  }, [])

  const logout = useCallback(async () => {
    try {
      await authService.logout()
    } catch {
      // even if the request fails, drop the local user so the UI signs out
    }
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({ user, isAuthenticated: user !== null, initializing, login, logout, acceptInvite, register }),
    [user, initializing, login, logout, acceptInvite, register],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
