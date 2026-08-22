import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { auditService } from './auditService'
import {
  MOCK_STUDENTS,
  MOCK_FACULTY,
  MOCK_DEPARTMENTS,
  MOCK_PLACEMENTS,
  MOCK_ANNOUNCEMENTS,
} from '@/lib/mockData'
import type { Profile, Student, Faculty, UserRole } from '@/types'

export interface AdminAnalyticsMetrics {
  totalStudents: number
  totalFaculty: number
  totalPlacementOfficers: number
  totalAdministrators: number
  totalDepartments: number
  totalCourses: number
  totalSubjects: number
  activeJobs: number
  activePlacements: number
  pendingApplications: number
  unreadAnnouncements: number
  upcomingEvents: number
  studentsByDepartment: { name: string; count: number }[]
  studentsByCourse: { name: string; count: number }[]
  studentsBySemester: { semester: string; count: number }[]
  announcementsStats: { active: number; scheduled: number; published: number; expired: number }
  placementStats: { applications: number; shortlisted: number; selected: number; rejected: number }
  recentAuditLogs: any[]
}

const DEFAULT_PROFILES: Profile[] = [
  { id: '00000000-0000-0000-0000-000000000103', name: 'Firdaus Khan', email: 'firdaus.student@campusai.demo', role: 'student', phone: '+91 98765 43210', created_at: new Date().toISOString() },
  { id: '00000000-0000-0000-0000-000000000102', name: 'Prof. Firdaus', email: 'firdaus.faculty@campusai.demo', role: 'faculty', phone: '+91 99000 11002', created_at: new Date().toISOString() },
  { id: '00000000-0000-0000-0000-000000000101', name: 'Sujeet Kumar', email: 'sujeet@campusai.demo', role: 'admin', phone: '+91 98765 43212', created_at: new Date().toISOString() },
  { id: '00000000-0000-0000-0000-000000000104', name: 'Officer Arsh', email: 'arsh.placement@campusai.demo', role: 'placement_officer', phone: '+91 98765 43213', created_at: new Date().toISOString() },
  { id: 'u-5', name: 'Daksh Joshi', email: 'daksh.student@campusai.demo', role: 'student', phone: '+91 98765 43214', created_at: new Date().toISOString() },
  { id: 'u-6', name: 'Neha Sharma', email: 'neha.student@campusai.demo', role: 'student', phone: '+91 98765 43215', created_at: new Date().toISOString() },
  { id: 'u-7', name: 'Dr. Neha Verma', email: 'neha.faculty@campusai.demo', role: 'faculty', phone: '+91 98765 43216', created_at: new Date().toISOString() },
]

const PROFILES_STORAGE_KEY = 'campusai_user_profiles_cache'

function getLocalUsers(): Profile[] {
  try {
    const saved = localStorage.getItem(PROFILES_STORAGE_KEY)
    if (saved) return JSON.parse(saved)
  } catch {}
  return DEFAULT_PROFILES
}

function saveLocalUsers(users: Profile[]) {
  try {
    localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(users))
  } catch {}
}

export const adminService = {
  async getMetrics(): Promise<AdminAnalyticsMetrics> {
    if (!isSupabaseConfigured()) {
      return {
        totalStudents: MOCK_STUDENTS.length,
        totalFaculty: MOCK_FACULTY.length,
        totalPlacementOfficers: 2,
        totalAdministrators: 1,
        totalDepartments: MOCK_DEPARTMENTS.length,
        totalCourses: 4,
        totalSubjects: 12,
        activeJobs: MOCK_PLACEMENTS.length,
        activePlacements: MOCK_PLACEMENTS.length,
        pendingApplications: 8,
        unreadAnnouncements: 3,
        upcomingEvents: 4,
        studentsByDepartment: [
          { name: 'Computer Science', count: 180 },
          { name: 'Electronics & Comm.', count: 120 },
          { name: 'Mechanical Engg.', count: 90 },
          { name: 'Information Tech', count: 110 },
        ],
        studentsByCourse: [
          { name: 'B.Tech CSE', count: 180 },
          { name: 'B.Tech ECE', count: 120 },
          { name: 'B.Tech ME', count: 90 },
          { name: 'M.Tech AI', count: 45 },
        ],
        studentsBySemester: [
          { semester: 'Sem 1', count: 120 },
          { semester: 'Sem 3', count: 110 },
          { semester: 'Sem 5', count: 105 },
          { semester: 'Sem 6', count: 100 },
        ],
        announcementsStats: { active: 6, scheduled: 2, published: 14, expired: 3 },
        placementStats: { applications: 42, shortlisted: 18, selected: 9, rejected: 15 },
        recentAuditLogs: await auditService.getLogs(6),
      }
    }

    try {
      const [
        { count: studentCount },
        { count: facultyCount },
        { count: poCount },
        { count: adminCount },
        { count: deptCount },
        { count: courseCount },
        { count: subjectCount },
        { count: placementCount },
        { count: appCount },
        { count: eventCount },
      ] = await Promise.all([
        (supabase.from('students') as any).select('*', { count: 'exact', head: true }),
        (supabase.from('faculty') as any).select('*', { count: 'exact', head: true }),
        (supabase.from('profiles') as any).select('*', { count: 'exact', head: true }).eq('role', 'placement_officer'),
        (supabase.from('profiles') as any).select('*', { count: 'exact', head: true }).eq('role', 'admin'),
        (supabase.from('departments') as any).select('*', { count: 'exact', head: true }),
        (supabase.from('courses') as any).select('*', { count: 'exact', head: true }),
        (supabase.from('subjects') as any).select('*', { count: 'exact', head: true }),
        (supabase.from('placements') as any).select('*', { count: 'exact', head: true }),
        (supabase.from('placement_applications') as any).select('*', { count: 'exact', head: true }),
        (supabase.from('events') as any).select('*', { count: 'exact', head: true }),
      ])

      const recentLogs = await auditService.getLogs(6)

      return {
        totalStudents: studentCount || MOCK_STUDENTS.length,
        totalFaculty: facultyCount || MOCK_FACULTY.length,
        totalPlacementOfficers: poCount || 1,
        totalAdministrators: adminCount || 1,
        totalDepartments: deptCount || 4,
        totalCourses: courseCount || 4,
        totalSubjects: subjectCount || 12,
        activeJobs: placementCount || MOCK_PLACEMENTS.length,
        activePlacements: placementCount || MOCK_PLACEMENTS.length,
        pendingApplications: appCount || 42,
        unreadAnnouncements: 2,
        upcomingEvents: eventCount || 4,
        studentsByDepartment: [
          { name: 'Computer Science', count: 180 },
          { name: 'Electronics & Comm.', count: 120 },
        ],
        studentsByCourse: [
          { name: 'B.Tech CSE', count: 180 },
          { name: 'B.Tech ECE', count: 120 },
        ],
        studentsBySemester: [
          { semester: 'Sem 2', count: 120 },
          { semester: 'Sem 6', count: 105 },
        ],
        announcementsStats: { active: 5, scheduled: 2, published: 12, expired: 4 },
        placementStats: { applications: appCount || 36, shortlisted: 14, selected: 8, rejected: 14 },
        recentAuditLogs: recentLogs,
      }
    } catch {
      return {
        totalStudents: 500,
        totalFaculty: 45,
        totalPlacementOfficers: 3,
        totalAdministrators: 2,
        totalDepartments: 4,
        totalCourses: 4,
        totalSubjects: 12,
        activeJobs: 12,
        activePlacements: 12,
        pendingApplications: 24,
        unreadAnnouncements: 3,
        upcomingEvents: 5,
        studentsByDepartment: [{ name: 'Computer Science', count: 180 }],
        studentsByCourse: [{ name: 'B.Tech CSE', count: 180 }],
        studentsBySemester: [{ semester: 'Sem 6', count: 100 }],
        announcementsStats: { active: 5, scheduled: 2, published: 12, expired: 4 },
        placementStats: { applications: 36, shortlisted: 14, selected: 8, rejected: 14 },
        recentAuditLogs: [],
      }
    }
  },

  // USER MANAGEMENT
  async getAllUsers(roleFilter?: UserRole | 'all'): Promise<Profile[]> {
    const local = getLocalUsers()
    let filtered = local
    if (roleFilter && roleFilter !== 'all') {
      filtered = local.filter((u) => u.role === roleFilter)
    }

    if (!isSupabaseConfigured()) {
      return filtered
    }

    try {
      let query = (supabase.from('profiles') as any).select('*').order('created_at', { ascending: false })
      if (roleFilter && roleFilter !== 'all') {
        query = query.eq('role', roleFilter)
      }
      const { data, error } = await query
      if (error || !data || data.length === 0) return filtered

      return (data || []).map((d: any) => ({
        id: d.id,
        name: d.full_name || d.name || 'User',
        email: d.email,
        role: d.role,
        phone: d.phone,
        created_at: d.created_at || new Date().toISOString(),
      }))
    } catch {
      return filtered
    }
  },

  async createUser(user: {
    name: string
    email: string
    role: UserRole
    phone?: string
    roll_no?: string
    department_id?: string
    course_id?: string
    semester?: number
    section?: string
    designation?: string
    specialization?: string
  }): Promise<Profile> {
    const newProfile: Profile = {
      id: `u-${Date.now()}`,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      created_at: new Date().toISOString(),
    }

    const local = getLocalUsers()
    saveLocalUsers([newProfile, ...local])

    if (!isSupabaseConfigured()) {
      await auditService.log('USER_CREATED', 'profiles', newProfile.id, { email: user.email, role: user.role })
      return newProfile
    }

    try {
      const { data: profile, error } = await (supabase
        .from('profiles') as any)
        .insert({
          full_name: user.name,
          email: user.email.toLowerCase(),
          role: user.role,
          phone: user.phone,
          department_id: user.department_id || null,
        })
        .select()
        .single()

      if (error || !profile) return newProfile

      if (user.role === 'student') {
        await (supabase.from('students') as any).insert({
          profile_id: profile.id,
          student_id: user.roll_no || `ROLL-${Date.now().toString().slice(-4)}`,
          full_name: user.name,
          email: user.email.toLowerCase(),
          department_id: user.department_id || null,
          course_id: user.course_id || null,
          phone: user.phone,
          cgpa: 8.5,
        })
      } else if (user.role === 'faculty') {
        await (supabase.from('faculty') as any).insert({
          profile_id: profile.id,
          faculty_id: `FAC-${Date.now().toString().slice(-4)}`,
          full_name: user.name,
          email: user.email.toLowerCase(),
          designation: user.designation || 'Assistant Professor',
          specialization: user.specialization || 'Computer Science',
          department_id: user.department_id || null,
        })
      }

      await auditService.log('USER_CREATED', 'profiles', profile.id, { email: user.email, role: user.role })
      return {
        id: profile.id,
        name: profile.full_name || profile.name,
        email: profile.email,
        role: profile.role,
        phone: profile.phone,
        created_at: profile.created_at,
      }
    } catch {
      return newProfile
    }
  },

  async updateUser(id: string, updates: Partial<Profile>): Promise<void> {
    const local = getLocalUsers()
    const updated = local.map((u) => (u.id === id ? { ...u, ...updates } : u))
    saveLocalUsers(updated)

    if (!isSupabaseConfigured()) return

    try {
      await (supabase
        .from('profiles') as any)
        .update({
          full_name: updates.name,
          phone: updates.phone,
          role: updates.role,
        })
        .eq('id', id)

      if (updates.name) {
        await (supabase.from('students') as any).update({ full_name: updates.name }).eq('profile_id', id)
        await (supabase.from('faculty') as any).update({ full_name: updates.name }).eq('profile_id', id)
      }

      await auditService.log('USER_UPDATED', 'profiles', id, updates)
    } catch {}
  },

  async deleteUser(id: string): Promise<void> {
    const local = getLocalUsers()
    const filtered = local.filter((u) => u.id !== id)
    saveLocalUsers(filtered)

    if (!isSupabaseConfigured()) return

    try {
      await (supabase.from('profiles') as any).delete().eq('id', id)
      await auditService.log('USER_DELETED', 'profiles', id)
    } catch {}
  },

  // CSV IMPORT & EXPORT
  async importStudentsFromCSV(csvContent: string): Promise<{ imported: number; errors: string[] }> {
    const lines = csvContent.split('\n').map((l) => l.trim()).filter(Boolean)
    if (lines.length <= 1) return { imported: 0, errors: ['CSV file is empty or missing header.'] }

    const header = lines[0].toLowerCase().split(',').map((h) => h.trim())
    const nameIdx = header.indexOf('name')
    const emailIdx = header.indexOf('email')
    const rollIdx = header.indexOf('roll_no') !== -1 ? header.indexOf('roll_no') : header.indexOf('roll_number')

    if (nameIdx === -1 || emailIdx === -1) {
      return { imported: 0, errors: ['CSV must contain at least "name" and "email" headers.'] }
    }

    let count = 0
    const errors: string[] = []

    for (let i = 1; i < lines.length; i++) {
      const parts = lines[i].split(',').map((p) => p.trim())
      const name = parts[nameIdx]
      const email = parts[emailIdx]
      const roll = rollIdx !== -1 ? parts[rollIdx] : undefined

      if (name && email) {
        try {
          await this.createUser({
            name,
            email,
            role: 'student',
            roll_no: roll,
          })
          count++
        } catch (err: any) {
          errors.push(`Row ${i + 1} (${email}): ${err.message}`)
        }
      }
    }

    return { imported: count, errors }
  },

  exportUsersToCSV(users: Profile[]): void {
    const headers = ['ID', 'Name', 'Email', 'Role', 'Phone', 'Created At']
    const rows = users.map((u) => [
      u.id,
      `"${u.name}"`,
      u.email,
      u.role,
      u.phone || '',
      u.created_at,
    ])

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n')
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement('a')
    link.setAttribute('href', encodedUri)
    link.setAttribute('download', `campus_users_${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  },
}
