import React, { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react'
import type { AuthUser, UserRole } from '@/types'
import {
  MOCK_PROFILES,
  MOCK_STUDENTS,
  MOCK_FACULTY,
  MOCK_ADMINS,
  MOCK_PLACEMENT_OFFICERS,
  DEMO_CREDENTIALS,
} from '@/lib/mockData'
import { sleep } from '@/lib/utils'

interface AuthContextValue {
  user: AuthUser | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<{ error?: string }>
  logout: () => void
  role: UserRole | null
}

const AuthContext = createContext<AuthContextValue | null>(null)

const SESSION_KEY = 'campusai_session'

function buildAuthUser(profileId: string): AuthUser | null {
  const profile = MOCK_PROFILES.find((p) => p.id === profileId)
  if (!profile) return null

  const user: AuthUser = { profile }

  if (profile.role === 'student') {
    user.student = MOCK_STUDENTS.find((s) => s.profile_id === profileId)
  } else if (profile.role === 'faculty') {
    user.faculty = MOCK_FACULTY.find((f) => f.profile_id === profileId)
  } else if (profile.role === 'admin') {
    user.admin = MOCK_ADMINS.find((a) => a.profile_id === profileId)
  } else if (profile.role === 'placement_officer') {
    user.placement_officer = MOCK_PLACEMENT_OFFICERS.find((p) => p.profile_id === profileId)
  }

  return user
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Restore session on mount
  useEffect(() => {
    const saved = localStorage.getItem(SESSION_KEY)
    if (saved) {
      const authUser = buildAuthUser(saved)
      setUser(authUser)
    }
    setIsLoading(false)
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    setIsLoading(true)
    await sleep(800) // Simulate network delay

    const cred = DEMO_CREDENTIALS.find(
      (c) => c.email.toLowerCase() === email.toLowerCase() && c.password === password
    )

    if (!cred) {
      setIsLoading(false)
      return { error: 'Invalid email or password.' }
    }

    const profile = MOCK_PROFILES.find((p) => p.email.toLowerCase() === email.toLowerCase())
    if (!profile) {
      setIsLoading(false)
      return { error: 'Account not found.' }
    }

    const authUser = buildAuthUser(profile.id)
    if (!authUser) {
      setIsLoading(false)
      return { error: 'Failed to load user profile.' }
    }

    setUser(authUser)
    localStorage.setItem(SESSION_KEY, profile.id)
    setIsLoading(false)
    return {}
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    localStorage.removeItem(SESSION_KEY)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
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
