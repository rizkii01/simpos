import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { authApi } from '@/api/endpoints'
import { TOKEN_KEY } from '@/api/client'
import type { AuthUser, LoginPayload } from '@/api/types'

type AuthContextValue = {
  user: AuthUser | null
  initializing: boolean
  login: (payload: LoginPayload) => Promise<AuthUser>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [initializing, setInitializing] = useState(true)

  useEffect(() => {
    const load = async () => {
      if (!localStorage.getItem(TOKEN_KEY)) {
        setInitializing(false)
        return
      }
      try {
        setUser(await authApi.me())
      } catch {
        localStorage.removeItem(TOKEN_KEY)
      } finally {
        setInitializing(false)
      }
    }
    void load()
    const onUnauthorized = () => setUser(null)
    window.addEventListener('simpos:unauthorized', onUnauthorized)
    return () => window.removeEventListener('simpos:unauthorized', onUnauthorized)
  }, [])

  const login = useCallback(async (payload: LoginPayload) => {
    const res = await authApi.login(payload)
    localStorage.setItem(TOKEN_KEY, res.token)
    setUser(res.user)
    return res.user
  }, [])

  const logout = useCallback(async () => {
    try { await authApi.logout() } finally {
      localStorage.removeItem(TOKEN_KEY)
      setUser(null)
    }
  }, [])

  return <AuthContext.Provider value={{ user, initializing, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider')
  return ctx
}
