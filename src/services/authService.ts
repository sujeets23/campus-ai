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

  // Ensure name is always clean and present
  const resolvedProfile: Profile = {
    ...profile,
    name: profile.name || (profile as any).full_name || 'User',
  }

  const user: AuthUser = { profile: resolvedProfile }

  if (profile.role === 'student') {
    const student = MOCK_STUDENTS.find((s) => s.profile_id === profileId)
    if (student) {
      user.student = {
        ...student,
        profile: resolvedProfile,
      }
    } else {
      user.student = {
        id: profile.id,
        profile_id: profile.id,
        roll_no: 'CS21B003',
        department_id: 'dept-cs',
        course_id: 'course-btech-cs',
        current_semester: 6,
        section: 'A',
        cgpa: 9.1,
        admission_year: 2021,
        profile: resolvedProfile,
      } as Student
    }
  } else if (profile.role === 'faculty') {
    const faculty = MOCK_FACULTY.find((f) => f.profile_id === profileId)
    if (faculty) {
      user.faculty = {
        ...faculty,
        profile: resolvedProfile,
      }
    } else {
      user.faculty = {
        id: profile.id,
        profile_id: profile.id,
        employee_id: 'FAC-FIRD',
        department_id: 'dept-cs',
        designation: 'Professor & Senior Researcher',
        specialization: 'Artificial Intelligence',
        joining_date: '2020-07-15',
        profile: resolvedProfile,
      } as Faculty
    }
  } else if (profile.role === 'admin') {
    user.admin = MOCK_ADMINS.find((a) => a.profile_id === profileId) || {
      id: profile.id,
      profile_id: profile.id,
      employee_id: 'ADM-SUJEET',
      profile: resolvedProfile,
    }
  } else if (profile.role === 'placement_officer') {
    user.placement_officer = MOCK_PLACEMENT_OFFICERS.find((p) => p.profile_id === profileId) || {
      id: profile.id,
      profile_id: profile.id,
      employee_id: 'PLO-ARSH',
      profile: resolvedProfile,
    }
  }

  return user
}

function resolveDemoProfile(inputEmailOrName: string): Profile | null {
  const clean = inputEmailOrName.trim().toLowerCase()

  // 1. Exact email match in MOCK_PROFILES
  let profile = MOCK_PROFILES.find((p) => p.email.toLowerCase() === clean)
  if (profile) return profile

  // 2. Exact email match in DEMO_CREDENTIALS
  const cred = DEMO_CREDENTIALS.find((c) => c.email.toLowerCase() === clean)
  if (cred) {
    profile = MOCK_PROFILES.find((p) => p.email.toLowerCase() === cred.email.toLowerCase())
    if (profile) return profile
  }

  // 3. Username / keyword matching
  if (clean === 'firdaus' || clean === 'firdaus.student' || clean === 'firdaus@campusai.demo' || clean === 'firdaus@campusai.edu') {
    return MOCK_PROFILES.find((p) => p.id === 'profile-student-firdaus') || null
  }
  if (clean === 'firdaus.faculty' || clean === 'proffirdaus' || clean === 'prof.firdaus') {
    return MOCK_PROFILES.find((p) => p.id === 'profile-faculty-firdaus') || null
  }
  if (clean === 'sujeet' || clean === 'admin' || clean === 'admin@campusai.demo') {
    return MOCK_PROFILES.find((p) => p.id === 'profile-admin-sujeet') || MOCK_PROFILES.find((p) => p.id === 'profile-admin-1') || null
  }
  if (clean === 'arsh' || clean === 'arsh.student') {
    return MOCK_PROFILES.find((p) => p.id === 'profile-student-arsh') || null
  }
  if (clean === 'arsh.placement' || clean === 'placement' || clean === 'placement@campusai.demo') {
    return MOCK_PROFILES.find((p) => p.id === 'profile-placement-arsh') || MOCK_PROFILES.find((p) => p.id === 'profile-placement-1') || null
  }
  if (clean === 'daksh') {
    return MOCK_PROFILES.find((p) => p.id === 'profile-student-daksh') || null
  }
  if (clean === 'neha' || clean === 'neha.student') {
    return MOCK_PROFILES.find((p) => p.id === 'profile-student-neha') || null
  }
  if (clean === 'neha.faculty' || clean === 'dr.neha') {
    return MOCK_PROFILES.find((p) => p.id === 'profile-faculty-neha') || null
  }
  if (clean === 'faculty' || clean === 'faculty@campusai.demo') {
    return MOCK_PROFILES.find((p) => p.id === 'profile-faculty-firdaus') || MOCK_PROFILES.find((p) => p.id === 'profile-faculty-1') || null
  }
  if (clean === 'student' || clean === 'student@campusai.demo') {
    return MOCK_PROFILES.find((p) => p.id === 'profile-student-firdaus') || MOCK_PROFILES.find((p) => p.id === 'profile-student-1') || null
  }

  // 4. Prefix match (e.g. "firdaus@something")
  const prefix = clean.split('@')[0]
  profile = MOCK_PROFILES.find((p) => p.email.toLowerCase().startsWith(prefix) || p.name.toLowerCase().includes(prefix))
  if (profile) return profile

  return null
}

export const authService = {
  /**
   * Signs in a user using Supabase Auth (or demo credentials fallback)
   */
  async signIn(email: string, password: string): Promise<{ user: AuthUser | null; error?: string }> {
    const demoProfile = resolveDemoProfile(email)

    // If matches a local demo account
    if (demoProfile) {
      const authUser = buildMockAuthUser(demoProfile.id)
      if (authUser) {
        localStorage.setItem('campusai_session', demoProfile.id)
        return { user: authUser }
      }
    }

    if (!isSupabaseConfigured()) {
      return { user: null, error: 'Invalid email or password.' }
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error || !data.user) {
        if (demoProfile) {
          const authUser = buildMockAuthUser(demoProfile.id)
          if (authUser) {
            localStorage.setItem('campusai_session', demoProfile.id)
            return { user: authUser }
          }
        }
        return { user: null, error: error?.message || 'Invalid login credentials' }
      }

      // Supabase user logged in successfully
      const authUser = await authService.getCurrentUser()
      return { user: authUser }
    } catch (err: any) {
      if (demoProfile) {
        const authUser = buildMockAuthUser(demoProfile.id)
        if (authUser) {
          localStorage.setItem('campusai_session', demoProfile.id)
          return { user: authUser }
        }
      }
      return { user: null, error: err.message || 'Authentication failed' }
    }
  },

  /**
   * Registers a new user account
   */
  async signUp(
    email: string,
    password: string,
    fullName: string,
    role: string = 'student'
  ): Promise<{ user: AuthUser | null; error?: string }> {
    if (!isSupabaseConfigured()) {
      // Local registration fallback
      const newId = `profile-${Date.now()}`
      const newProfile: Profile = {
        id: newId,
        email,
        name: fullName,
        role: role as any,
        created_at: new Date().toISOString(),
      }
      MOCK_PROFILES.unshift(newProfile)
      if (role === 'student') {
        MOCK_STUDENTS.unshift({
          id: `student-${Date.now()}`,
          profile_id: newId,
          roll_no: 'CS21B' + String(Math.floor(100 + Math.random() * 900)),
          department_id: 'dept-cs',
          course_id: 'course-btech-cs',
          current_semester: 6,
          section: 'A',
          cgpa: 8.8,
          admission_year: 2021,
          profile: newProfile,
        })
      }
      localStorage.setItem('campusai_session', newId)
      const authUser = buildMockAuthUser(newId)
      return { user: authUser }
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
        const loginRes = await supabase.auth.signInWithPassword({ email, password })
        if (loginRes.error) {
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
   * Loads the current session profile and role-specific data
   */
  async getCurrentUser(): Promise<AuthUser | null> {
    const saved = localStorage.getItem('campusai_session')

    if (!isSupabaseConfigured()) {
      return saved ? buildMockAuthUser(saved) : null
    }

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        return saved ? buildMockAuthUser(saved) : null
      }

      // Fetch user profile from Supabase
      let { data: profileData } = await (supabase
        .from('profiles') as any)
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle()

      if (!profileData && user.email) {
        const { data: byEmail } = await (supabase
          .from('profiles') as any)
          .select('*')
          .eq('email', user.email)
          .maybeSingle()

        if (byEmail) {
          profileData = byEmail
          await (supabase.from('profiles') as any).update({ user_id: user.id }).eq('id', byEmail.id)
        }
      }

      if (!profileData) {
        const meta = user.user_metadata || {}
        const newProfile: Profile = {
          id: user.id,
          email: user.email || '',
          name: meta.full_name || meta.name || user.email?.split('@')[0] || 'User',
          role: (meta.role as any) || 'student',
          created_at: new Date().toISOString(),
        }
        return { profile: newProfile }
      }

      const rawProfile: any = profileData
      const profile: Profile = {
        id: rawProfile.id,
        email: rawProfile.email,
        name: rawProfile.full_name || rawProfile.name || rawProfile.email?.split('@')[0] || 'User',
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
            roll_no: rawStudent.student_id || 'CS21B003',
            department_id: rawStudent.department_id,
            course_id: rawStudent.course_id,
            current_semester: 6,
            section: 'A',
            cgpa: Number(rawStudent.cgpa || 9.1),
            admission_year: 2021,
            profile,
            department: rawStudent.department,
            course: rawStudent.course,
          } as Student
        } else {
          authUser.student = {
            id: rawProfile.id,
            profile_id: rawProfile.id,
            roll_no: 'CS21B003',
            department_id: 'd0000001-0000-0000-0000-000000000001',
            course_id: 'c0000001-0000-0000-0000-000000000001',
            current_semester: 6,
            section: 'A',
            cgpa: 9.1,
            admission_year: 2021,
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
            employee_id: rawFaculty.faculty_id || 'FAC-FIRD',
            department_id: rawFaculty.department_id || 'd0000001-0000-0000-0000-000000000001',
            designation: rawFaculty.designation || 'Professor',
            specialization: 'Computer Science & AI',
            joining_date: '2020-07-15',
            profile,
            department: rawFaculty.department,
          } as Faculty
        } else {
          authUser.faculty = {
            id: rawProfile.id,
            profile_id: rawProfile.id,
            employee_id: 'FAC-FIRD',
            department_id: 'd0000001-0000-0000-0000-000000000001',
            designation: 'Professor & Senior Researcher',
            specialization: 'Computer Science & AI',
            joining_date: '2020-07-15',
            profile,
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
      return saved ? buildMockAuthUser(saved) : null
    }
  },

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
        const saved = localStorage.getItem('campusai_session')
        callback(saved ? buildMockAuthUser(saved) : null)
      }
    })

    return {
      unsubscribe: () => {
        subscription.unsubscribe()
      },
    }
  },
}
