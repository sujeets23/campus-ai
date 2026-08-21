import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { MOCK_FACULTY } from '@/lib/mockData'
import type { Faculty } from '@/types'

export const facultyService = {
  async getAllFaculty(): Promise<Faculty[]> {
    if (!isSupabaseConfigured()) return MOCK_FACULTY

    try {
      const { data, error } = await supabase
        .from('faculty')
        .select(`
          *,
          profile:profiles(*),
          department:departments(*)
        `)
        .order('full_name', { ascending: true })

      if (error || !data || data.length === 0) return MOCK_FACULTY

      return data.map((f: any) => ({
        id: f.id,
        profile_id: f.profile_id || f.id,
        employee_id: f.faculty_id,
        department_id: f.department_id || '',
        designation: f.designation,
        specialization: 'Computer Systems',
        joining_date: '2019-01-15',
        profile: {
          id: f.profile?.id || f.id,
          email: f.email,
          name: f.full_name,
          role: 'faculty',
          avatar_url: f.profile_image || undefined,
          phone: f.phone || undefined,
          created_at: f.created_at,
        },
        department: f.department,
      }))
    } catch {
      return MOCK_FACULTY
    }
  },

  async getFacultyById(id: string): Promise<Faculty | null> {
    const list = await facultyService.getAllFaculty()
    return list.find((f) => f.id === id || f.profile_id === id) || null
  },
}
