import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { MOCK_TIMETABLE, MOCK_SUBJECTS } from '@/lib/mockData'
import type { TimetableEntry } from '@/types'

const TIMETABLE_STORAGE_KEY = 'campusai_custom_timetable_entries'

function getLocalTimetable(): TimetableEntry[] {
  try {
    const saved = localStorage.getItem(TIMETABLE_STORAGE_KEY)
    if (saved) return JSON.parse(saved)
  } catch {}
  return MOCK_TIMETABLE
}

function saveLocalTimetable(entries: TimetableEntry[]) {
  try {
    localStorage.setItem(TIMETABLE_STORAGE_KEY, JSON.stringify(entries))
  } catch {}
}

export interface ClashValidationResult {
  hasClash: boolean
  conflictingClass?: TimetableEntry
  message?: string
}

export const timetableService = {
  /**
   * Validates whether a proposed class slot clashes with existing classes.
   * Compares day_of_week, start_time, and end_time.
   */
  validateClassClash(
    newClass: {
      id?: string
      day_of_week: number
      start_time: string
      end_time: string
    },
    existingClasses: TimetableEntry[]
  ): ClashValidationResult {
    const [startH, startM] = newClass.start_time.split(':').map(Number)
    const [endH, endM] = newClass.end_time.split(':').map(Number)
    const startMins = startH * 60 + startM
    const endMins = endH * 60 + endM

    if (endMins <= startMins) {
      return {
        hasClash: true,
        message: 'End time must be after start time.',
      }
    }

    const sameDayClasses = existingClasses.filter(
      (c) => c.day_of_week === newClass.day_of_week && c.id !== newClass.id
    )

    for (const c of sameDayClasses) {
      const [cH1, cM1] = c.start_time.split(':').map(Number)
      const [cH2, cM2] = c.end_time.split(':').map(Number)
      const cStartMins = cH1 * 60 + cM1
      const cEndMins = cH2 * 60 + cM2

      // Check overlap: StartA < EndB AND EndA > StartB
      if (startMins < cEndMins && endMins > cStartMins) {
        return {
          hasClash: true,
          conflictingClass: c,
          message: `Schedule conflict! Overlaps with ${c.subject?.name || 'an existing class'} (${c.start_time} - ${c.end_time}, Room ${c.room}).`,
        }
      }
    }

    return { hasClash: false }
  },

  async getTimetableForSection(sectionName: string = 'A'): Promise<TimetableEntry[]> {
    if (!isSupabaseConfigured()) {
      return getLocalTimetable().filter((t) => t.section === sectionName)
    }

    try {
      const { data, error } = await supabase
        .from('timetable')
        .select(`
          *,
          subject:subjects(*),
          faculty:faculty(
            *,
            profile:profiles(*)
          )
        `)
        .order('start_time', { ascending: true })

      if (error || !data || data.length === 0) {
        return getLocalTimetable().filter((t) => t.section === sectionName)
      }

      return data.map((t: any) => ({
        id: t.id,
        subject_id: t.subject_id,
        faculty_id: t.faculty_id,
        section: sectionName,
        day_of_week: t.day_of_week,
        start_time: t.start_time,
        end_time: t.end_time,
        room: t.room,
        subject: t.subject,
        faculty: t.faculty ? {
          ...t.faculty,
          profile: t.faculty.profile,
        } : undefined,
      }))
    } catch {
      return getLocalTimetable().filter((t) => t.section === sectionName)
    }
  },

  async getTimetableForFaculty(facultyId: string): Promise<TimetableEntry[]> {
    if (!isSupabaseConfigured()) {
      return getLocalTimetable().filter((t) => t.faculty_id === facultyId)
    }

    try {
      const { data, error } = await supabase
        .from('timetable')
        .select(`
          *,
          subject:subjects(*),
          faculty:faculty(
            *,
            profile:profiles(*)
          )
        `)
        .eq('faculty_id', facultyId)
        .order('start_time', { ascending: true })

      if (error || !data || data.length === 0) {
        return getLocalTimetable().filter((t) => t.faculty_id === facultyId)
      }

      return data.map((t: any) => ({
        id: t.id,
        subject_id: t.subject_id,
        faculty_id: t.faculty_id,
        section: 'A',
        day_of_week: t.day_of_week,
        start_time: t.start_time,
        end_time: t.end_time,
        room: t.room,
        subject: t.subject,
        faculty: t.faculty,
      }))
    } catch {
      return getLocalTimetable().filter((t) => t.faculty_id === facultyId)
    }
  },

  async addTimetableEntry(entry: {
    subject_id: string
    day_of_week: number
    start_time: string
    end_time: string
    room: string
    section: string
    faculty_id?: string
  }): Promise<{ success: boolean; entry?: TimetableEntry; error?: string }> {
    const local = getLocalTimetable()
    const clash = this.validateClassClash(entry, local)
    if (clash.hasClash) {
      return { success: false, error: clash.message }
    }

    const sub = MOCK_SUBJECTS.find((s) => s.id === entry.subject_id)
    const newEntry: TimetableEntry = {
      id: `tt-${Date.now()}`,
      subject_id: entry.subject_id,
      day_of_week: entry.day_of_week,
      start_time: entry.start_time,
      end_time: entry.end_time,
      room: entry.room,
      section: entry.section,
      faculty_id: entry.faculty_id || 'fac-1',
      subject: sub,
    }

    const updated = [...local, newEntry]
    saveLocalTimetable(updated)

    if (isSupabaseConfigured()) {
      try {
        await (supabase.from('timetable') as any).insert({
          subject_id: entry.subject_id,
          day_of_week: entry.day_of_week,
          start_time: entry.start_time,
          end_time: entry.end_time,
          room: entry.room,
          section: entry.section,
          faculty_id: entry.faculty_id || null,
        })
      } catch {}
    }

    return { success: true, entry: newEntry }
  },

  async deleteTimetableEntry(id: string): Promise<boolean> {
    const local = getLocalTimetable()
    const updated = local.filter((t) => t.id !== id)
    saveLocalTimetable(updated)

    if (isSupabaseConfigured()) {
      try {
        await supabase.from('timetable').delete().eq('id', id)
      } catch {}
    }
    return true
  },
}
