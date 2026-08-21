import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { MOCK_TIMETABLE } from '@/lib/mockData'
import type { TimetableEntry } from '@/types'

export const timetableService = {
  async getTimetableForSection(sectionName: string): Promise<TimetableEntry[]> {
    if (!isSupabaseConfigured()) {
      return MOCK_TIMETABLE.filter((t) => t.section === sectionName)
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
        return MOCK_TIMETABLE.filter((t) => t.section === sectionName)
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
      return MOCK_TIMETABLE.filter((t) => t.section === sectionName)
    }
  },

  async getTimetableForFaculty(facultyId: string): Promise<TimetableEntry[]> {
    if (!isSupabaseConfigured()) {
      return MOCK_TIMETABLE.filter((t) => t.faculty_id === facultyId)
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
        return MOCK_TIMETABLE.filter((t) => t.faculty_id === facultyId)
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
      return MOCK_TIMETABLE.filter((t) => t.faculty_id === facultyId)
    }
  },
}
