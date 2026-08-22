import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { MOCK_EVENTS } from '@/lib/mockData'
import type { Event, DeletedItemRecord } from '@/types'

const EVENTS_STORAGE_KEY = 'campusai_published_events'
const EVENT_REGS_STORAGE_KEY = 'campusai_student_event_registrations'

export interface EventRegistrationData {
  id: string
  eventId: string
  studentId: string
  studentName: string
  rollNo: string
  email: string
  department: string
  semester: number
  phone: string
  specialRequirements?: string
  registeredAt: string
}

function getLocalEvents(): Event[] {
  try {
    const saved = localStorage.getItem(EVENTS_STORAGE_KEY)
    if (saved) return JSON.parse(saved)
  } catch {}
  return MOCK_EVENTS.map((e) => ({ ...e, is_deleted: false }))
}

function saveLocalEvents(events: Event[]) {
  try {
    localStorage.setItem(EVENTS_STORAGE_KEY, JSON.stringify(events))
  } catch {}
}

function getLocalRegistrations(): EventRegistrationData[] {
  try {
    const saved = localStorage.getItem(EVENT_REGS_STORAGE_KEY)
    if (saved) return JSON.parse(saved)
  } catch {}
  return [
    {
      id: 'reg-init-1',
      eventId: 'event-1',
      studentId: 'student-1',
      studentName: 'Firdaus Khan',
      rollNo: 'CS2022001',
      email: 'firdaus.student@campusai.demo',
      department: 'Computer Science',
      semester: 6,
      phone: '+91 98765 43210',
      registeredAt: new Date().toISOString(),
    },
  ]
}

function saveLocalRegistrations(regs: EventRegistrationData[]) {
  try {
    localStorage.setItem(EVENT_REGS_STORAGE_KEY, JSON.stringify(regs))
  } catch {}
}

export const eventService = {
  /**
   * Fetches active (non-deleted) events with registration counts
   */
  async getEvents(studentId?: string): Promise<Event[]> {
    const localEvents = getLocalEvents().filter((e) => !e.is_deleted)
    const regs = getLocalRegistrations()
    const userRegs = new Set(regs.filter((r) => !studentId || r.studentId === studentId).map((r) => r.eventId))

    if (!isSupabaseConfigured()) {
      return localEvents.map((e) => ({
        ...e,
        is_registered: userRegs.has(e.id),
      }))
    }

    try {
      const { data, error } = await supabase
        .from('events')
        .select(`
          *,
          registrations:event_registrations(count)
        `)
        .or('is_deleted.is.null,is_deleted.eq.false')
        .order('event_date', { ascending: true })

      if (error) {
        return localEvents.map((e) => ({
          ...e,
          is_registered: userRegs.has(e.id),
        }))
      }

      return (data || []).map((e: any) => ({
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
        is_deleted: Boolean(e.is_deleted),
        deleted_at: e.deleted_at || undefined,
        deleted_by: e.deleted_by || undefined,
        is_registered: userRegs.has(e.id),
        registrations_count: e.registrations?.[0]?.count || 0,
      }))
    } catch {
      return localEvents.map((e) => ({
        ...e,
        is_registered: userRegs.has(e.id),
      }))
    }
  },

  /**
   * Fetches soft-deleted events for the module's Recycle Bin
   */
  async getDeletedEvents(): Promise<DeletedItemRecord[]> {
    const localDeleted = getLocalEvents()
      .filter((e) => e.is_deleted)
      .map((e) => ({
        id: e.id,
        title: e.title,
        module: 'Events',
        deleted_at: e.deleted_at || new Date().toISOString(),
        deleted_by: e.deleted_by,
        deleted_by_name: e.deleted_by_name || 'Administrator',
        metadata: { Category: e.category, Venue: e.venue, Date: e.event_date },
        originalItem: e,
      }))

    if (!isSupabaseConfigured()) {
      return localDeleted
    }

    try {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('is_deleted', true)
        .order('deleted_at', { ascending: false })

      if (error) return localDeleted

      return (data || []).map((e: any) => ({
        id: e.id,
        title: e.title,
        module: 'Events',
        deleted_at: e.deleted_at || e.created_at,
        deleted_by: e.deleted_by,
        deleted_by_name: 'Administrator',
        metadata: { Category: e.category, Venue: e.venue, Date: e.event_date },
        originalItem: e,
      }))
    } catch {
      return localDeleted
    }
  },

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
    created_by?: string
  }): Promise<Event> {
    const newE: Event = {
      id: `event-${Date.now()}`,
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
      is_deleted: false,
    }

    const localEvents = getLocalEvents()
    saveLocalEvents([newE, ...localEvents])

    if (isSupabaseConfigured()) {
      try {
        const { data: inserted, error } = await (supabase.from('events') as any)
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
            created_by: data.created_by || null,
            is_deleted: false,
          })
          .select('*')
          .single()

        if (!error && inserted) {
          return {
            id: inserted.id,
            title: inserted.title,
            description: inserted.description,
            event_date: inserted.event_date,
            event_time: inserted.start_time || '10:00',
            venue: inserted.venue,
            organizer: inserted.organizer,
            category: inserted.category,
            capacity: inserted.capacity,
            registration_deadline: inserted.registration_deadline,
            banner_url: inserted.banner_url,
            created_at: inserted.created_at,
            is_deleted: false,
          }
        }
      } catch {}
    }

    return newE
  },

  /**
   * Soft deletes an event (moves to Recently Deleted)
   */
  async softDeleteEvent(id: string, userId?: string, userName?: string): Promise<boolean> {
    const local = getLocalEvents()
    const updated = local.map((e) =>
      e.id === id
        ? {
            ...e,
            is_deleted: true,
            deleted_at: new Date().toISOString(),
            deleted_by: userId,
            deleted_by_name: userName || 'Current User',
          }
        : e
    )
    saveLocalEvents(updated)

    if (isSupabaseConfigured()) {
      try {
        const { error } = await (supabase.from('events') as any)
          .update({
            is_deleted: true,
            deleted_at: new Date().toISOString(),
            deleted_by: userId || null,
          })
          .eq('id', id)
        return !error
      } catch {
        return true
      }
    }
    return true
  },

  /**
   * Restores a soft-deleted event back to active
   */
  async restoreEvent(id: string): Promise<boolean> {
    const local = getLocalEvents()
    const updated = local.map((e) =>
      e.id === id ? { ...e, is_deleted: false, deleted_at: null, deleted_by: null } : e
    )
    saveLocalEvents(updated)

    if (isSupabaseConfigured()) {
      try {
        const { error } = await (supabase.from('events') as any)
          .update({
            is_deleted: false,
            deleted_at: null,
            deleted_by: null,
          })
          .eq('id', id)
        return !error
      } catch {
        return true
      }
    }
    return true
  },

  /**
   * Permanently deletes an event from the database
   */
  async permanentDeleteEvent(id: string): Promise<boolean> {
    const local = getLocalEvents().filter((e) => e.id !== id)
    saveLocalEvents(local)

    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.from('events').delete().eq('id', id)
        return !error
      } catch {
        return true
      }
    }
    return true
  },

  async registerForEvent(eventId: string, studentId: string): Promise<{ success: boolean; error?: string }> {
    return this.registerForEventDetailed({
      eventId,
      studentId,
      studentName: 'Student',
      rollNo: 'CS2022001',
      email: 'student@campusai.demo',
      department: 'Computer Science',
      semester: 6,
      phone: '+91 98765 43210',
    })
  },

  async registerForEventDetailed(regData: {
    eventId: string
    studentId: string
    studentName: string
    rollNo: string
    email: string
    department: string
    semester: number
    phone: string
    specialRequirements?: string
  }): Promise<{ success: boolean; registration?: EventRegistrationData; error?: string }> {
    const regs = getLocalRegistrations()
    const alreadyRegistered = regs.some(
      (r) => r.eventId === regData.eventId && r.studentId === regData.studentId
    )

    if (alreadyRegistered) {
      return { success: false, error: 'You are already registered for this event.' }
    }

    const newReg: EventRegistrationData = {
      id: `reg-${Date.now()}`,
      ...regData,
      registeredAt: new Date().toISOString(),
    }

    saveLocalRegistrations([newReg, ...regs])

    if (isSupabaseConfigured()) {
      try {
        await (supabase.from('event_registrations') as any).insert({
          event_id: regData.eventId,
          student_id: regData.studentId,
          status: 'registered',
        })
      } catch {}
    }

    return { success: true, registration: newReg }
  },

  async cancelRegistration(eventId: string, studentId: string): Promise<boolean> {
    const regs = getLocalRegistrations()
    const filtered = regs.filter((r) => !(r.eventId === eventId && r.studentId === studentId))
    saveLocalRegistrations(filtered)

    if (isSupabaseConfigured()) {
      try {
        await supabase
          .from('event_registrations')
          .delete()
          .eq('event_id', eventId)
          .eq('student_id', studentId)
      } catch {}
    }
    return true
  },
}
