import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { MOCK_DEPARTMENTS, MOCK_COURSES, MOCK_SUBJECTS } from '@/lib/mockData'
import type { Department, Course, Subject } from '@/types'

export const departmentService = {
  async getDepartments(): Promise<Department[]> {
    if (!isSupabaseConfigured()) return MOCK_DEPARTMENTS

    try {
      const { data, error } = await supabase
        .from('departments')
        .select('*')
        .order('name', { ascending: true })

      if (error || !data || data.length === 0) return MOCK_DEPARTMENTS

      return (data as any[]).map((d: any) => ({
        id: d.id,
        name: d.name,
        code: d.code,
        created_at: d.created_at,
      }))
    } catch {
      return MOCK_DEPARTMENTS
    }
  },

  async getCourses(departmentId?: string): Promise<Course[]> {
    if (!isSupabaseConfigured()) {
      return departmentId
        ? MOCK_COURSES.filter((c) => c.department_id === departmentId)
        : MOCK_COURSES
    }

    try {
      let query = supabase.from('courses').select('*')
      if (departmentId) query = query.eq('department_id', departmentId)

      const { data, error } = await query

      if (error || !data || data.length === 0) return MOCK_COURSES

      return (data as any[]).map((c: any) => ({
        id: c.id,
        name: c.name,
        code: c.code,
        department_id: c.department_id,
        duration_years: 4,
        total_semesters: 8,
        created_at: c.created_at,
      }))
    } catch {
      return MOCK_COURSES
    }
  },

  async getSubjects(courseId?: string): Promise<Subject[]> {
    if (!isSupabaseConfigured()) {
      return courseId
        ? MOCK_SUBJECTS.filter((s) => s.course_id === courseId)
        : MOCK_SUBJECTS
    }

    try {
      let query = supabase.from('subjects').select('*')
      if (courseId) query = query.eq('course_id', courseId)

      const { data, error } = await query

      if (error || !data || data.length === 0) return MOCK_SUBJECTS

      return (data as any[]).map((s: any) => ({
        id: s.id,
        name: s.name,
        code: s.code,
        department_id: s.department_id,
        course_id: s.course_id,
        semester: 5,
        credits: Number(s.credits),
        subject_type: s.subject_type as any,
        created_at: s.created_at,
      }))
    } catch {
      return MOCK_SUBJECTS
    }
  },
}
