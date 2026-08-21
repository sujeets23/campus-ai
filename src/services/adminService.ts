import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import {
  MOCK_STUDENTS,
  MOCK_FACULTY,
  MOCK_DEPARTMENTS,
  MOCK_PLACEMENTS,
  MOCK_ANNOUNCEMENTS,
} from '@/lib/mockData'

export interface AdminMetrics {
  totalStudents: number
  totalFaculty: number
  totalDepartments: number
  activePlacements: number
  unreadAnnouncements: number
}

export const adminService = {
  async getMetrics(): Promise<AdminMetrics> {
    if (!isSupabaseConfigured()) {
      return {
        totalStudents: MOCK_STUDENTS.length,
        totalFaculty: MOCK_FACULTY.length,
        totalDepartments: MOCK_DEPARTMENTS.length,
        activePlacements: MOCK_PLACEMENTS.length,
        unreadAnnouncements: MOCK_ANNOUNCEMENTS.filter((a) => !a.is_read).length,
      }
    }

    try {
      const [
        { count: studentCount },
        { count: facultyCount },
        { count: deptCount },
        { count: placementCount },
        { count: annCount },
      ] = await Promise.all([
        supabase.from('students').select('*', { count: 'exact', head: true }),
        supabase.from('faculty').select('*', { count: 'exact', head: true }),
        supabase.from('departments').select('*', { count: 'exact', head: true }),
        supabase.from('placements').select('*', { count: 'exact', head: true }),
        supabase.from('announcements').select('*', { count: 'exact', head: true }).eq('is_published', true),
      ])

      return {
        totalStudents: studentCount || MOCK_STUDENTS.length,
        totalFaculty: facultyCount || MOCK_FACULTY.length,
        totalDepartments: deptCount || MOCK_DEPARTMENTS.length,
        activePlacements: placementCount || MOCK_PLACEMENTS.length,
        unreadAnnouncements: annCount || 3,
      }
    } catch {
      return {
        totalStudents: MOCK_STUDENTS.length,
        totalFaculty: MOCK_FACULTY.length,
        totalDepartments: MOCK_DEPARTMENTS.length,
        activePlacements: MOCK_PLACEMENTS.length,
        unreadAnnouncements: 3,
      }
    }
  },

  async logAction(action: string, entityType: string, entityId?: string, metadata?: any): Promise<void> {
    if (!isSupabaseConfigured()) return

    try {
      const { data } = await supabase.auth.getUser()
      if (data.user) {
        await (supabase.from('audit_logs') as any).insert({
          user_id: data.user.id,
          action,
          entity_type: entityType,
          entity_id: entityId || null,
          metadata: metadata || {},
        })
      }
    } catch {
      // Ignored
    }
  },
}
