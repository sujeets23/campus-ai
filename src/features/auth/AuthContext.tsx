import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react'
import type { AuthUser, UserRole } from '@/types'
import { authService } from '@/services/authService'

interface AuthContextValue {
  user: AuthUser | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<{ error?: string }>
  signup: (email: string, password: string, fullName: string, role?: string) => Promise<{ error?: string }>
  // Alias for signup — used by LoginPage registration modal
  registerAccount: (name: string, email: string, password: string, role: UserRole) => Promise<{ error?: string }>
  logout: () => Promise<void>
  role: UserRole | null
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Restore session on mount and subscribe to auth changes
  useEffect(() => {
    let isMounted = true

    async function initAuth() {
      try {
        const initialUser = await authService.getCurrentUser()
        if (isMounted) {
          setUser(initialUser)
          setIsLoading(false)
        }
      } catch {
        if (isMounted) setIsLoading(false)
      }
    }

    initAuth()

    const { unsubscribe } = authService.onAuthStateChange((updatedUser) => {
      if (isMounted) {
        setUser(updatedUser)
        setIsLoading(false)
      }
    })

    return () => {
      isMounted = false
      unsubscribe()
    }
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true)
    const result = await authService.signIn(email, password)
    setIsLoading(false)

    if (result.error) {
      return { error: result.error }
    }

    setUser(result.user)
    return {}
  }, [])

  const signup = useCallback(async (email: string, password: string, fullName: string, role: string = 'student') => {
    setIsLoading(true)
    const result = await authService.signUp(email, password, fullName, role)
    setIsLoading(false)

    if (result.error) {
      return { error: result.error }
    }

    setUser(result.user)
    return {}
  }, [])

  // Alias used by the registration modal in LoginPage
  const registerAccount = useCallback(async (name: string, email: string, password: string, role: UserRole) => {
    return signup(email, password, name, role)
  }, [signup])

  const logout = useCallback(async () => {
    await authService.signOut()
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        signup,
        registerAccount,
        logout,
        role: user?.profile.role ?? null,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
