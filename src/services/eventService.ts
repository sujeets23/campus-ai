import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { MOCK_EVENTS } from '@/lib/mockData'
import type { Event } from '@/types'

export const eventService = {
  async getEvents(studentId?: string): Promise<Event[]> {
    if (!isSupabaseConfigured()) return MOCK_EVENTS

    try {
      const { data, error } = await supabase
        .from('events')
        .select(`
          *,
          registrations:event_registrations(count)
        `)
        .order('event_date', { ascending: true })

      if (error || !data || data.length === 0) return MOCK_EVENTS

      let userRegistrations = new Set<string>()
      if (studentId) {
        const { data: regs } = await supabase
          .from('event_registrations')
          .select('event_id')
          .eq('student_id', studentId)
          .eq('status', 'registered')

        if (regs) {
          (regs as any[]).forEach((r) => userRegistrations.add(r.event_id))
        }
      }

      return (data as any[]).map((e: any) => ({
        id: e.id,
        title: e.title,
        description: e.description,
        event_date: e.event_date,
        event_time: e.start_time || '10:00',
        venue: e.venue,
        organizer: e.organizer,
        category: e.category,
        registration_deadline: e.registration_deadline || undefined,
        capacity: e.capacity || 100,
        banner_url: e.banner_url || undefined,
        created_at: e.created_at,
        is_registered: studentId ? userRegistrations.has(e.id) : false,
        registrations_count: e.registrations?.[0]?.count || 0,
      }))
    } catch {
      return MOCK_EVENTS
    }
  },

  /**
   * Creates an event (Staff, Admin, Faculty)
   */
  async createEvent(data: {
    title: string
    description: string
    category: string
    venue: string
    organizer: string
    event_date: string
    event_time: string
    capacity?: number
    registration_deadline?: string
    banner_url?: string
  }): Promise<Event | null> {
    if (!isSupabaseConfigured()) {
      const newE: Event = {
        id: 'event-' + Date.now(),
        title: data.title,
        description: data.description,
        event_date: data.event_date,
        event_time: data.event_time,
        venue: data.venue,
        organizer: data.organizer,
        category: data.category,
        capacity: data.capacity || 100,
        registration_deadline: data.registration_deadline,
        banner_url: data.banner_url,
        created_at: new Date().toISOString(),
      }
      MOCK_EVENTS.unshift(newE)
      return newE
    }

    try {
      const { data: inserted, error } = await (supabase
        .from('events') as any)
        .insert({
          title: data.title,
          description: data.description,
          category: data.category,
          venue: data.venue,
          organizer: data.organizer,
          event_date: data.event_date,
          start_time: data.event_time,
          capacity: data.capacity || 100,
          registration_deadline: data.registration_deadline || null,
          banner_url: data.banner_url || null,
        })
        .select('*')
        .single()

      if (error || !inserted) return null

      return {
        id: inserted.id,
        title: inserted.title,
        description: inserted.description,
        event_date: inserted.event_date,
        event_time: inserted.start_time,
        venue: inserted.venue,
        organizer: inserted.organizer,
        category: inserted.category,
        capacity: inserted.capacity,
        registration_deadline: inserted.registration_deadline,
        banner_url: inserted.banner_url,
        created_at: inserted.created_at,
      }
    } catch {
      return null
    }
  },

  async registerForEvent(eventId: string, studentId: string): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured()) return { success: true }

    try {
      const { data, error } = await (supabase as any).rpc('register_for_event', {
        p_event_id: eventId,
        p_student_id: studentId,
      })

      if (error) return { success: false, error: error.message }
      const res = data as any
      return { success: res.success, error: res.error }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  },

  async cancelRegistration(eventId: string, studentId: string): Promise<boolean> {
    if (!isSupabaseConfigured()) return true

    try {
      const { error } = await supabase
        .from('event_registrations')
        .delete()
        .eq('event_id', eventId)
        .eq('student_id', studentId)

      return !error
    } catch {
      return false
    }
  },
}
