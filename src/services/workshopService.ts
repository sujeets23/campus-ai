import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { MOCK_WORKSHOPS } from '@/lib/mockData'
import type { Workshop, DeletedItemRecord } from '@/types'

const LOCAL_WORKSHOPS: Workshop[] = MOCK_WORKSHOPS.map((w) => ({ ...w, is_deleted: false }))

export const workshopService = {
  async getWorkshops(studentId?: string): Promise<Workshop[]> {
    const local = LOCAL_WORKSHOPS.filter((w) => !w.is_deleted)
    if (!isSupabaseConfigured()) return local

    try {
      const { data, error } = await supabase
        .from('workshops')
        .select(`
          *,
          registrations:workshop_registrations(count)
        `)
        .or('is_deleted.is.null,is_deleted.eq.false')
        .order('date', { ascending: true })

      if (error) return local

      let userRegistrations = new Set<string>()
      if (studentId) {
        const { data: regs } = await supabase
          .from('workshop_registrations')
          .select('workshop_id')
          .eq('student_id', studentId)
          .eq('status', 'registered')

        if (regs) {
          (regs as any[]).forEach((r) => userRegistrations.add(r.workshop_id))
        }
      }

      return (data || []).map((w: any) => ({
        id: w.id,
        title: w.title,
        speaker: w.speaker,
        topic: w.title,
        workshop_date: w.date,
        workshop_time: w.start_time || '10:00',
        duration_hours: 4,
        venue: w.venue,
        total_seats: w.capacity || 50,
        registered_seats: w.registrations?.[0]?.count || 0,
        registration_deadline: w.registration_deadline || '',
        description: w.description,
        created_at: w.created_at,
        is_deleted: Boolean(w.is_deleted),
        deleted_at: w.deleted_at,
        deleted_by: w.deleted_by,
        is_registered: studentId ? userRegistrations.has(w.id) : false,
      }))
    } catch {
      return local
    }
  },

  async getDeletedWorkshops(): Promise<DeletedItemRecord[]> {
    const localDeleted: DeletedItemRecord[] = LOCAL_WORKSHOPS.filter((w) => w.is_deleted).map((w) => ({
      id: w.id,
      title: w.title,
      module: 'Workshops',
      deleted_at: w.deleted_at || new Date().toISOString(),
      deleted_by: w.deleted_by,
      deleted_by_name: 'Administrator',
      metadata: { Speaker: w.speaker, Venue: w.venue, Date: w.workshop_date },
      originalItem: w,
    }))

    if (!isSupabaseConfigured()) return localDeleted

    try {
      const { data, error } = await supabase
        .from('workshops')
        .select('*')
        .eq('is_deleted', true)
        .order('deleted_at', { ascending: false })

      if (error) return localDeleted

      return (data || []).map((w: any) => ({
        id: w.id,
        title: w.title,
        module: 'Workshops',
        deleted_at: w.deleted_at || w.created_at,
        deleted_by: w.deleted_by,
        deleted_by_name: 'Administrator',
        metadata: { Speaker: w.speaker, Venue: w.venue, Date: w.date },
        originalItem: w,
      }))
    } catch {
      return localDeleted
    }
  },

  async createWorkshop(data: {
    title: string
    speaker: string
    venue: string
    workshop_date: string
    workshop_time: string
    capacity?: number
    description: string
    registration_deadline?: string
    created_by?: string
  }): Promise<Workshop | null> {
    const newW: Workshop = {
      id: 'workshop-' + Date.now(),
      title: data.title,
      speaker: data.speaker,
      topic: data.title,
      workshop_date: data.workshop_date,
      workshop_time: data.workshop_time,
      duration_hours: 4,
      venue: data.venue,
      total_seats: data.capacity || 50,
      registered_seats: 0,
      registration_deadline: data.registration_deadline || '',
      description: data.description,
      created_at: new Date().toISOString(),
      is_deleted: false,
    }

    if (!isSupabaseConfigured()) {
      LOCAL_WORKSHOPS.unshift(newW)
      return newW
    }

    try {
      const { data: inserted, error } = await (supabase
        .from('workshops') as any)
        .insert({
          title: data.title,
          speaker: data.speaker,
          venue: data.venue,
          date: data.workshop_date,
          start_time: data.workshop_time,
          capacity: data.capacity || 50,
          description: data.description,
          registration_deadline: data.registration_deadline || null,
          created_by: data.created_by || null,
          is_deleted: false,
        })
        .select('*')
        .single()

      if (error || !inserted) {
        LOCAL_WORKSHOPS.unshift(newW)
        return newW
      }

      return {
        id: inserted.id,
        title: inserted.title,
        speaker: inserted.speaker,
        topic: inserted.title,
        workshop_date: inserted.date,
        workshop_time: inserted.start_time,
        duration_hours: 4,
        venue: inserted.venue,
        total_seats: inserted.capacity,
        registered_seats: 0,
        registration_deadline: inserted.registration_deadline || '',
        description: inserted.description,
        created_at: inserted.created_at,
        is_deleted: false,
      }
    } catch {
      LOCAL_WORKSHOPS.unshift(newW)
      return newW
    }
  },

  async softDeleteWorkshop(id: string, userId?: string): Promise<boolean> {
    const target = LOCAL_WORKSHOPS.find((w) => w.id === id)
    if (target) {
      target.is_deleted = true
      target.deleted_at = new Date().toISOString()
      target.deleted_by = userId
    }

    if (isSupabaseConfigured()) {
      try {
        const { error } = await (supabase.from('workshops') as any)
          .update({ is_deleted: true, deleted_at: new Date().toISOString(), deleted_by: userId || null })
          .eq('id', id)
        return !error
      } catch {
        return true
      }
    }
    return true
  },

  async restoreWorkshop(id: string): Promise<boolean> {
    const target = LOCAL_WORKSHOPS.find((w) => w.id === id)
    if (target) {
      target.is_deleted = false
      target.deleted_at = null
      target.deleted_by = null
    }

    if (isSupabaseConfigured()) {
      try {
        const { error } = await (supabase.from('workshops') as any)
          .update({ is_deleted: false, deleted_at: null, deleted_by: null })
          .eq('id', id)
        return !error
      } catch {
        return true
      }
    }
    return true
  },

  async permanentDeleteWorkshop(id: string): Promise<boolean> {
    const idx = LOCAL_WORKSHOPS.findIndex((w) => w.id === id)
    if (idx !== -1) LOCAL_WORKSHOPS.splice(idx, 1)

    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.from('workshops').delete().eq('id', id)
        return !error
      } catch {
        return true
      }
    }
    return true
  },

  async registerForWorkshop(workshopId: string, studentId: string): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured()) return { success: true }

    try {
      const { data, error } = await (supabase as any).rpc('register_for_workshop', {
        p_workshop_id: workshopId,
        p_student_id: studentId,
      })

      if (error) return { success: false, error: error.message }
      const res = data as any
      return { success: res?.success ?? true, error: res?.error }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  },

  async cancelRegistration(workshopId: string, studentId: string): Promise<boolean> {
    if (!isSupabaseConfigured()) return true

    try {
      const { error } = await supabase
        .from('workshop_registrations')
        .delete()
        .eq('workshop_id', workshopId)
        .eq('student_id', studentId)

      return !error
    } catch {
      return false
    }
  },
}
