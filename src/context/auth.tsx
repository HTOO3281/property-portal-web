import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { authApi } from '@/api/endpoints'
import { AUTH_LOGOUT_EVENT, tokenStore } from '@/lib/api-client'
import type { AuthResponse, LoginBody, RegisterBody, User } from '@/types/api'

interface AuthContextValue {
  user: User | null
  /** true while the initial `/auth/me` check is running */
  isLoading: boolean
  isAuthenticated: boolean
  isAdmin: boolean
  login: (body: LoginBody) => Promise<User>
  register: (body: RegisterBody) => Promise<User>
  logout: () => void
  setUser: (user: User) => void
  refresh: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [user, setUserState] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(() => !!tokenStore.get())

  const refresh = useCallback(async () => {
    if (!tokenStore.get()) {
      setUserState(null)
      return
    }
    try {
      setUserState(await authApi.me())
    } catch {
      // 401 is handled by the interceptor; other errors keep the user logged out for now.
      setUserState(null)
    }
  }, [])

  useEffect(() => {
    if (!tokenStore.get()) return
    refresh().finally(() => setIsLoading(false))
  }, [refresh])

  useEffect(() => {
    const onForcedLogout = () => {
      setUserState(null)
      queryClient.removeQueries({ queryKey: ['my-listings'] })
      queryClient.removeQueries({ queryKey: ['admin'] })
      toast.error('Your session has expired. Please log in again.')
    }
    window.addEventListener(AUTH_LOGOUT_EVENT, onForcedLogout)
    return () => window.removeEventListener(AUTH_LOGOUT_EVENT, onForcedLogout)
  }, [queryClient])

  const handleAuth = useCallback((res: AuthResponse) => {
    tokenStore.set(res.token)
    setUserState(res.user)
    return res.user
  }, [])

  const login = useCallback(
    async (body: LoginBody) => handleAuth(await authApi.login(body)),
    [handleAuth],
  )
  const register = useCallback(
    async (body: RegisterBody) => handleAuth(await authApi.register(body)),
    [handleAuth],
  )

  const logout = useCallback(() => {
    tokenStore.clear()
    setUserState(null)
    queryClient.removeQueries({ queryKey: ['my-listings'] })
    queryClient.removeQueries({ queryKey: ['admin'] })
  }, [queryClient])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isLoading,
      isAuthenticated: !!user,
      isAdmin: user?.role === 'ADMIN',
      login,
      register,
      logout,
      setUser: setUserState,
      refresh,
    }),
    [user, isLoading, login, register, logout, refresh],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
