import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { MOCK_STUDENTS } from '@/lib/mockData'
import type { Student } from '@/types'

export const studentService = {
  async getAllStudents(): Promise<Student[]> {
    if (!isSupabaseConfigured()) return MOCK_STUDENTS

    try {
      const { data, error } = await (supabase
        .from('students') as any)
        .select(`
          *,
          profile:profiles(*),
          department:departments(*),
          course:courses(*)
        `)
        .order('student_id', { ascending: true })

      if (error || !data || data.length === 0) return MOCK_STUDENTS

      return (data as any[]).map((s: any) => ({
        id: s.id,
        profile_id: s.profile_id,
        roll_no: s.student_id,
        department_id: s.department_id,
        course_id: s.course_id,
        current_semester: 5,
        section: 'A',
        cgpa: Number(s.cgpa),
        admission_year: 2022,
        profile: s.profile ? {
          id: s.profile.id,
          name: s.profile.full_name,
          email: s.profile.email,
          role: s.profile.role,
          avatar_url: s.profile.avatar_url,
          created_at: s.profile.created_at,
        } : undefined,
        department: s.department,
        course: s.course,
      })) as Student[]
    } catch {
      return MOCK_STUDENTS
    }
  },

  async getStudentById(studentId: string): Promise<Student | null> {
    const list = await studentService.getAllStudents()
    return list.find((s) => s.id === studentId || s.roll_no === studentId) || null
  },

  async updateStudentProfile(
    studentId: string,
    updates: Partial<Student> & { phone?: string; skills?: string[] }
  ): Promise<boolean> {
    if (!isSupabaseConfigured()) return true

    try {
      const { error } = await (supabase
        .from('students') as any)
        .update({
          phone: updates.phone,
          skills: updates.skills,
          updated_at: new Date().toISOString(),
        })
        .eq('id', studentId)

      return !error
    } catch {
      return false
    }
  },
}
