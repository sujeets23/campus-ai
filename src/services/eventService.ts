import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { MOCK_EVENTS } from '@/lib/mockData'
import type { Event } from '@/types'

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
  return MOCK_EVENTS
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
  async getEvents(studentId?: string): Promise<Event[]> {
    const localEvents = getLocalEvents()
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
        .order('event_date', { ascending: true })

      if (error || !data || data.length === 0) {
        return localEvents.map((e) => ({
          ...e,
          is_registered: userRegs.has(e.id),
        }))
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
    }

    const localEvents = getLocalEvents()
    saveLocalEvents([newE, ...localEvents])

    if (isSupabaseConfigured()) {
      try {
        await (supabase.from('events') as any).insert({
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
      } catch {}
    }

    return newE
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
