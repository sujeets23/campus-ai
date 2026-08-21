import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { MOCK_ACTIVITIES } from '@/lib/mockData'
import type { Activity } from '@/types'

export const activityService = {
  async getStudentActivities(studentId: string): Promise<Activity[]> {
    if (!isSupabaseConfigured()) {
      return MOCK_ACTIVITIES.filter((a) => a.student_id === studentId)
    }

    try {
      const { data, error } = await supabase
        .from('activities')
        .select('*')
        .eq('student_id', studentId)
        .order('activity_date', { ascending: false })

      if (error || !data || data.length === 0) {
        return MOCK_ACTIVITIES.filter((a) => a.student_id === studentId)
      }

      return (data as any[]).map((a: any) => ({
        id: a.id,
        student_id: a.student_id,
        title: a.title,
        category: a.category,
        description: a.description || undefined,
        date: a.activity_date,
        organizer: a.organizer || undefined,
        certificate_url: a.certificate_url || undefined,
        created_at: a.created_at,
      }))
    } catch {
      return MOCK_ACTIVITIES.filter((a) => a.student_id === studentId)
    }
  },

  async addActivity(
    studentId: string,
    activity: { title: string; category: any; description?: string; date: string; organizer?: string; certificateUrl?: string }
  ): Promise<boolean> {
    if (!isSupabaseConfigured()) return true

    try {
      const { error } = await (supabase.from('activities') as any).insert({
        student_id: studentId,
        title: activity.title,
        category: activity.category,
        description: activity.description || null,
        activity_date: activity.date,
        organizer: activity.organizer || null,
        certificate_url: activity.certificateUrl || null,
      })

      return !error
    } catch {
      return false
    }
  },
}
