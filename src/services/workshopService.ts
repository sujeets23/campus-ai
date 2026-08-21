import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { MOCK_WORKSHOPS } from '@/lib/mockData'
import type { Workshop } from '@/types'

export const workshopService = {
  async getWorkshops(studentId?: string): Promise<Workshop[]> {
    if (!isSupabaseConfigured()) return MOCK_WORKSHOPS

    try {
      const { data, error } = await supabase
        .from('workshops')
        .select(`
          *,
          registrations:workshop_registrations(count)
        `)
        .order('date', { ascending: true })

      if (error || !data || data.length === 0) return MOCK_WORKSHOPS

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

      return (data as any[]).map((w: any) => ({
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
        is_registered: studentId ? userRegistrations.has(w.id) : false,
      }))
    } catch {
      return MOCK_WORKSHOPS
    }
  },

  /**
   * Creates a workshop (Faculty, Admin, Placement Officer)
   */
  async createWorkshop(data: {
    title: string
    speaker: string
    venue: string
    workshop_date: string
    workshop_time: string
    capacity?: number
    description: string
    registration_deadline?: string
  }): Promise<Workshop | null> {
    if (!isSupabaseConfigured()) {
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
      }
      MOCK_WORKSHOPS.unshift(newW)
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
        })
        .select('*')
        .single()

      if (error || !inserted) return null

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
      }
    } catch {
      return null
    }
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
      return { success: res.success, error: res.error }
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
