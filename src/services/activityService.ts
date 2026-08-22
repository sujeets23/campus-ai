import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { MOCK_ACTIVITIES } from '@/lib/mockData'
import type { Activity, DeletedItemRecord } from '@/types'

const LOCAL_ACTIVITIES: Activity[] = MOCK_ACTIVITIES.map((a) => ({ ...a, is_deleted: false }))

export const activityService = {
  async getStudentActivities(studentId: string): Promise<Activity[]> {
    const local = LOCAL_ACTIVITIES.filter((a) => !a.is_deleted && a.student_id === studentId)

    if (!isSupabaseConfigured()) {
      return local
    }

    try {
      const { data, error } = await supabase
        .from('activities')
        .select('*')
        .eq('student_id', studentId)
        .or('is_deleted.is.null,is_deleted.eq.false')
        .order('activity_date', { ascending: false })

      if (error) return local

      return (data || []).map((a: any) => ({
        id: a.id,
        student_id: a.student_id,
        title: a.title,
        category: a.category,
        description: a.description || undefined,
        date: a.activity_date,
        organizer: a.organizer || undefined,
        certificate_url: a.certificate_url || undefined,
        created_at: a.created_at,
        is_deleted: Boolean(a.is_deleted),
        deleted_at: a.deleted_at,
        deleted_by: a.deleted_by,
      }))
    } catch {
      return local
    }
  },

  async getDeletedActivities(studentId?: string): Promise<DeletedItemRecord[]> {
    const localDeleted: DeletedItemRecord[] = LOCAL_ACTIVITIES.filter((a) => a.is_deleted && (!studentId || a.student_id === studentId)).map((a) => ({
      id: a.id,
      title: a.title,
      module: 'Co-Curricular Activities',
      deleted_at: a.deleted_at || new Date().toISOString(),
      deleted_by: a.deleted_by,
      deleted_by_name: 'Student',
      metadata: { Category: a.category, Date: a.date },
      originalItem: a,
    }))

    if (!isSupabaseConfigured()) return localDeleted

    try {
      let query = supabase.from('activities').select('*').eq('is_deleted', true)
      if (studentId) query = query.eq('student_id', studentId)

      const { data, error } = await query.order('deleted_at', { ascending: false })
      if (error) return localDeleted

      return (data || []).map((a: any) => ({
        id: a.id,
        title: a.title,
        module: 'Co-Curricular Activities',
        deleted_at: a.deleted_at || a.created_at,
        deleted_by: a.deleted_by,
        deleted_by_name: 'Student',
        metadata: { Category: a.category, Date: a.activity_date },
        originalItem: a,
      }))
    } catch {
      return localDeleted
    }
  },

  async addActivity(
    studentId: string,
    activity: { title: string; category: any; description?: string; date: string; organizer?: string; certificateUrl?: string }
  ): Promise<boolean> {
    const newAct: Activity = {
      id: `act-${Date.now()}`,
      student_id: studentId,
      title: activity.title,
      category: activity.category,
      description: activity.description,
      date: activity.date,
      organizer: activity.organizer,
      certificate_url: activity.certificateUrl,
      created_at: new Date().toISOString(),
      is_deleted: false,
    }
    LOCAL_ACTIVITIES.unshift(newAct)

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
        is_deleted: false,
      })

      return !error
    } catch {
      return false
    }
  },

  async softDeleteActivity(id: string, userId?: string): Promise<boolean> {
    const target = LOCAL_ACTIVITIES.find((a) => a.id === id)
    if (target) {
      target.is_deleted = true
      target.deleted_at = new Date().toISOString()
      target.deleted_by = userId
    }

    if (isSupabaseConfigured()) {
      try {
        const { error } = await (supabase.from('activities') as any)
          .update({ is_deleted: true, deleted_at: new Date().toISOString(), deleted_by: userId || null })
          .eq('id', id)
        return !error
      } catch {
        return true
      }
    }
    return true
  },

  async restoreActivity(id: string): Promise<boolean> {
    const target = LOCAL_ACTIVITIES.find((a) => a.id === id)
    if (target) {
      target.is_deleted = false
      target.deleted_at = null
      target.deleted_by = null
    }

    if (isSupabaseConfigured()) {
      try {
        const { error } = await (supabase.from('activities') as any)
          .update({ is_deleted: false, deleted_at: null, deleted_by: null })
          .eq('id', id)
        return !error
      } catch {
        return true
      }
    }
    return true
  },

  async permanentDeleteActivity(id: string): Promise<boolean> {
    const idx = LOCAL_ACTIVITIES.findIndex((a) => a.id === id)
    if (idx !== -1) LOCAL_ACTIVITIES.splice(idx, 1)

    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.from('activities').delete().eq('id', id)
        return !error
      } catch {
        return true
      }
    }
    return true
  },
}
