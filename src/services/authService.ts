import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import {
  MOCK_PROFILES,
  MOCK_STUDENTS,
  MOCK_FACULTY,
  MOCK_ADMINS,
  MOCK_PLACEMENT_OFFICERS,
  DEMO_CREDENTIALS,
} from '@/lib/mockData'
import type { AuthUser, Profile, Student, Faculty, Admin, PlacementOfficer } from '@/types'

function buildMockAuthUser(profileId: string): AuthUser | null {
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

export const authService = {
  /**
   * Signs in a user using Supabase Auth (or demo credentials when offline)
   */
  async signIn(email: string, password: string): Promise<{ user: AuthUser | null; error?: string }> {
    if (!isSupabaseConfigured()) {
      const cred = DEMO_CREDENTIALS.find(
        (c) => c.email.toLowerCase() === email.toLowerCase() && c.password === password
      )

      if (!cred) {
        return { user: null, error: 'Invalid email or password.' }
      }

      const profile = MOCK_PROFILES.find((p) => p.email.toLowerCase() === email.toLowerCase())
      if (!profile) {
        return { user: null, error: 'Account not found.' }
      }

      const authUser = buildMockAuthUser(profile.id)
      if (!authUser) {
        return { user: null, error: 'Failed to load user profile.' }
      }

      localStorage.setItem('campusai_session', profile.id)
      return { user: authUser }
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error || !data.user) {
        // Fallback to local demo accounts if user hasn't created auth.users yet
        const cred = DEMO_CREDENTIALS.find(
          (c) => c.email.toLowerCase() === email.toLowerCase() && (c.password === password || password === 'Demo@1234')
        )
        if (cred) {
          const profile = MOCK_PROFILES.find((p) => p.email.toLowerCase() === email.toLowerCase())
          if (profile) {
            const authUser = buildMockAuthUser(profile.id)
            if (authUser) {
              localStorage.setItem('campusai_session', profile.id)
              return { user: authUser }
            }
          }
        }
        return { user: null, error: error?.message || 'Invalid login credentials' }
      }

      // Supabase user logged in successfully
      const authUser = await authService.getCurrentUser()
      return { user: authUser }
    } catch (err: any) {
      return { user: null, error: err.message || 'Authentication failed' }
    }
  },

  /**
   * Registers a new user account in Supabase Auth and database
   */
  async signUp(
    email: string,
    password: string,
    fullName: string,
    role: string = 'student'
  ): Promise<{ user: AuthUser | null; error?: string }> {
    if (!isSupabaseConfigured()) {
      return { user: null, error: 'Supabase is not configured. Please check your .env.local file.' }
    }

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            role,
          },
        },
      })

      if (error) {
        return { user: null, error: error.message }
      }

      if (!data.user) {
        return { user: null, error: 'Registration could not be completed.' }
      }

      // If user session is established automatically, sign in
      if (!data.session) {
        // Attempt immediate login
        const loginRes = await supabase.auth.signInWithPassword({ email, password })
        if (loginRes.error) {
          // If Supabase has email confirmation enabled
          return {
            user: null,
            error: 'Account created! Please check your email inbox to confirm your address before logging in.',
          }
        }
      }

      const authUser = await authService.getCurrentUser()
      return { user: authUser }
    } catch (err: any) {
      return { user: null, error: err.message || 'Registration failed' }
    }
  },

  /**
   * Signs out the user
   */
  async signOut(): Promise<void> {
    localStorage.removeItem('campusai_session')
    if (isSupabaseConfigured()) {
      try {
        await supabase.auth.signOut()
      } catch {
        // Continue logout
      }
    }
  },

  /**
   * Loads the current session profile and role-specific data from Supabase PostgreSQL
   */
  async getCurrentUser(): Promise<AuthUser | null> {
    if (!isSupabaseConfigured()) {
      const saved = localStorage.getItem('campusai_session')
      return saved ? buildMockAuthUser(saved) : null
    }

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        const saved = localStorage.getItem('campusai_session')
        return saved ? buildMockAuthUser(saved) : null
      }

      // 1. Fetch user profile
      let { data: profileData } = await (supabase
        .from('profiles') as any)
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle()

      // Fallback check by email if user_id match isn't linked yet
      if (!profileData && user.email) {
        const { data: byEmail } = await (supabase
          .from('profiles') as any)
          .select('*')
          .eq('email', user.email)
          .maybeSingle()

        if (byEmail) {
          profileData = byEmail
          // Update user_id link
          await (supabase.from('profiles') as any).update({ user_id: user.id }).eq('id', byEmail.id)
        }
      }

      if (!profileData) {
        // Construct basic profile from user metadata if trigger hasn't finished
        const meta = user.user_metadata || {}
        const newProfile: Profile = {
          id: user.id,
          email: user.email || '',
          name: meta.full_name || user.email?.split('@')[0] || 'User',
          role: (meta.role as any) || 'student',
          created_at: new Date().toISOString(),
        }
        return { profile: newProfile }
      }

      const rawProfile: any = profileData
      const profile: Profile = {
        id: rawProfile.id,
        email: rawProfile.email,
        name: rawProfile.full_name,
        role: rawProfile.role,
        avatar_url: rawProfile.avatar_url || undefined,
        phone: rawProfile.phone || undefined,
        created_at: rawProfile.created_at,
      }

      const authUser: AuthUser = { profile }

      if (rawProfile.role === 'student') {
        const { data: studentData } = await (supabase
          .from('students') as any)
          .select(`
            *,
            department:departments(*),
            course:courses(*)
          `)
          .or(`profile_id.eq.${rawProfile.id},user_id.eq.${user.id}`)
          .maybeSingle()

        if (studentData) {
          const rawStudent: any = studentData
          authUser.student = {
            id: rawStudent.id,
            profile_id: rawProfile.id,
            roll_no: rawStudent.student_id,
            department_id: rawStudent.department_id,
            course_id: rawStudent.course_id,
            current_semester: 5,
            section: 'A',
            cgpa: Number(rawStudent.cgpa || 8.0),
            admission_year: 2022,
            profile,
            department: rawStudent.department,
            course: rawStudent.course,
          } as Student
        } else {
          // Dynamic student fallback
          authUser.student = {
            id: rawProfile.id,
            profile_id: rawProfile.id,
            roll_no: 'CS21B' + rawProfile.id.substring(0, 4).toUpperCase(),
            department_id: 'd0000001-0000-0000-0000-000000000001',
            course_id: 'c0000001-0000-0000-0000-000000000001',
            current_semester: 5,
            section: 'A',
            cgpa: 8.5,
            admission_year: 2022,
            profile,
          } as Student
        }
      } else if (rawProfile.role === 'faculty') {
        const { data: facultyData } = await (supabase
          .from('faculty') as any)
          .select(`
            *,
            department:departments(*)
          `)
          .or(`profile_id.eq.${rawProfile.id},user_id.eq.${user.id}`)
          .maybeSingle()

        if (facultyData) {
          const rawFaculty: any = facultyData
          authUser.faculty = {
            id: rawFaculty.id,
            profile_id: rawProfile.id,
            employee_id: rawFaculty.faculty_id || 'FAC-001',
            department_id: rawFaculty.department_id || 'd0000001-0000-0000-0000-000000000001',
            designation: rawFaculty.designation || 'Professor',
            specialization: 'Computer Science & AI',
            joining_date: '2020-08-01',
            profile,
            department: rawFaculty.department,
          } as Faculty
        }
      } else if (rawProfile.role === 'admin') {
        authUser.admin = {
          id: rawProfile.id,
          profile_id: rawProfile.id,
          employee_id: 'EMP-ADM-01',
          admin_level: 'superadmin',
          profile,
        } as Admin
      } else if (rawProfile.role === 'placement_officer') {
        authUser.placement_officer = {
          id: rawProfile.id,
          profile_id: rawProfile.id,
          employee_id: 'EMP-TPO-01',
          department_id: 'd0000001-0000-0000-0000-000000000001',
          profile,
        } as PlacementOfficer
      }

      return authUser
    } catch {
      const saved = localStorage.getItem('campusai_session')
      return saved ? buildMockAuthUser(saved) : null
    }
  },

  /**
   * Listen to auth state changes from Supabase
   */
  onAuthStateChange(callback: (user: AuthUser | null) => void) {
    if (!isSupabaseConfigured()) {
      return { unsubscribe: () => {} }
    }

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session) {
        const currentUser = await authService.getCurrentUser()
        callback(currentUser)
      } else {
        callback(null)
      }
    })

    return {
      unsubscribe: () => {
        subscription.unsubscribe()
      },
    }
  },
}
