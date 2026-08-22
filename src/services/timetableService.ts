import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { MOCK_TIMETABLE, MOCK_SUBJECTS, MOCK_FACULTY } from '@/lib/mockData'
import type { TimetableEntry, DeletedItemRecord, ClashValidationResult, AutoScheduleSlot } from '@/types'

const TIMETABLE_STORAGE_KEY = 'campusai_custom_timetable_entries'

function getLocalTimetable(): TimetableEntry[] {
  try {
    const saved = localStorage.getItem(TIMETABLE_STORAGE_KEY)
    if (saved) return JSON.parse(saved)
  } catch {}
  return MOCK_TIMETABLE.map((t) => ({
    ...t,
    status: 'scheduled',
    academic_term: 'Spring 2026',
    is_deleted: false,
  }))
}

function saveLocalTimetable(entries: TimetableEntry[]) {
  try {
    localStorage.setItem(TIMETABLE_STORAGE_KEY, JSON.stringify(entries))
  } catch {}
}

export const timetableService = {
  /**
   * Validates whether a proposed class slot clashes with existing classes.
   * Compares day_of_week, start_time, end_time, room, faculty, and section.
   */
  validateClassClash(
    newClass: {
      id?: string
      day_of_week: number
      start_time: string
      end_time: string
      room?: string
      faculty_id?: string
      section?: string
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
        type: 'time',
        message: 'End time must be after start time.',
      }
    }

    const sameDayClasses = existingClasses.filter(
      (c) => c.day_of_week === newClass.day_of_week && c.id !== newClass.id && !c.is_deleted
    )

    for (const c of sameDayClasses) {
      const [cH1, cM1] = c.start_time.split(':').map(Number)
      const [cH2, cM2] = c.end_time.split(':').map(Number)
      const cStartMins = cH1 * 60 + cM1
      const cEndMins = cH2 * 60 + cM2

      // Check overlap: StartA < EndB AND EndA > StartB
      const hasTimeOverlap = startMins < cEndMins && endMins > cStartMins
      if (!hasTimeOverlap) continue

      // 1. Room collision
      if (newClass.room && c.room && newClass.room.trim().toLowerCase() === c.room.trim().toLowerCase()) {
        return {
          hasClash: true,
          conflictingClass: c,
          type: 'room',
          message: `Room Conflict! "${c.room}" is already booked for ${c.subject?.code || 'another class'} (${c.start_time} - ${c.end_time}).`,
        }
      }

      // 2. Faculty collision
      if (newClass.faculty_id && c.faculty_id && newClass.faculty_id === c.faculty_id) {
        return {
          hasClash: true,
          conflictingClass: c,
          type: 'faculty',
          message: `Faculty Overlap! Instructor already has lecture in Room ${c.room} (Sec ${c.section}, ${c.start_time} - ${c.end_time}).`,
        }
      }

      // 3. Section collision
      if (newClass.section && c.section && newClass.section === c.section) {
        return {
          hasClash: true,
          conflictingClass: c,
          type: 'section',
          message: `Section Conflict! Section ${c.section} is already attending ${c.subject?.name || 'Class'} (${c.start_time} - ${c.end_time}).`,
        }
      }
    }

    return { hasClash: false }
  },

  /**
   * Scans an entire list of timetable entries and returns all detected conflicts.
   */
  findGlobalConflicts(entries: TimetableEntry[]): { type: string; description: string; entries: TimetableEntry[] }[] {
    const active = entries.filter((e) => !e.is_deleted)
    const conflicts: { type: string; description: string; entries: TimetableEntry[] }[] = []

    for (let i = 0; i < active.length; i++) {
      for (let j = i + 1; j < active.length; j++) {
        const a = active[i]
        const b = active[j]

        if (a.day_of_week !== b.day_of_week) continue

        const [aH1, aM1] = a.start_time.split(':').map(Number)
        const [aH2, aM2] = a.end_time.split(':').map(Number)
        const [bH1, bM1] = b.start_time.split(':').map(Number)
        const [bH2, bM2] = b.end_time.split(':').map(Number)

        const aStart = aH1 * 60 + aM1
        const aEnd = aH2 * 60 + aM2
        const bStart = bH1 * 60 + bM1
        const bEnd = bH2 * 60 + bM2

        const overlap = aStart < bEnd && aEnd > bStart
        if (!overlap) continue

        if (a.room.trim().toLowerCase() === b.room.trim().toLowerCase()) {
          conflicts.push({
            type: 'Room Double-Booking',
            description: `Room "${a.room}" is double-booked on Day ${a.day_of_week} between ${a.start_time}-${a.end_time} (${a.subject?.code}) and ${b.start_time}-${b.end_time} (${b.subject?.code}).`,
            entries: [a, b],
          })
        }

        if (a.faculty_id && b.faculty_id && a.faculty_id === b.faculty_id) {
          conflicts.push({
            type: 'Faculty Overlap',
            description: `Faculty member is assigned to two overlapping classes on Day ${a.day_of_week}: Sec ${a.section} (${a.room}) and Sec ${b.section} (${b.room}).`,
            entries: [a, b],
          })
        }
      }
    }

    return conflicts
  },

  /**
   * Fetches active timetable entries for student section
   */
  async getTimetableForSection(sectionName: string = 'A'): Promise<TimetableEntry[]> {
    const local = getLocalTimetable().filter(
      (t) => !t.is_deleted && (!sectionName || t.section === sectionName)
    )

    if (!isSupabaseConfigured()) {
      return local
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
        .or('is_deleted.is.null,is_deleted.eq.false')
        .order('start_time', { ascending: true })

      if (error) return local

      const mapped = (data || []).map((t: any) => ({
        id: t.id,
        subject_id: t.subject_id,
        faculty_id: t.faculty_id,
        section: t.section || sectionName,
        day_of_week: t.day_of_week,
        start_time: t.start_time,
        end_time: t.end_time,
        room: t.room,
        status: t.status || 'scheduled',
        week_number: t.week_number || 1,
        academic_term: t.academic_term || 'Spring 2026',
        notes: t.notes,
        is_deleted: Boolean(t.is_deleted),
        deleted_at: t.deleted_at,
        deleted_by: t.deleted_by,
        subject: t.subject,
        faculty: t.faculty
          ? {
              ...t.faculty,
              profile: t.faculty.profile,
            }
          : undefined,
      }))

      return mapped.filter((t: any) => !sectionName || t.section === sectionName)
    } catch {
      return local
    }
  },

  /**
   * Fetches active timetable entries for faculty member
   */
  async getTimetableForFaculty(facultyId: string): Promise<TimetableEntry[]> {
    const local = getLocalTimetable().filter(
      (t) => !t.is_deleted && (!facultyId || t.faculty_id === facultyId)
    )

    if (!isSupabaseConfigured()) {
      return local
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
        .or('is_deleted.is.null,is_deleted.eq.false')
        .order('start_time', { ascending: true })

      if (error) return local

      const mapped = (data || []).map((t: any) => ({
        id: t.id,
        subject_id: t.subject_id,
        faculty_id: t.faculty_id,
        section: t.section || 'A',
        day_of_week: t.day_of_week,
        start_time: t.start_time,
        end_time: t.end_time,
        room: t.room,
        status: t.status || 'scheduled',
        week_number: t.week_number || 1,
        academic_term: t.academic_term || 'Spring 2026',
        notes: t.notes,
        is_deleted: Boolean(t.is_deleted),
        deleted_at: t.deleted_at,
        deleted_by: t.deleted_by,
        subject: t.subject,
        faculty: t.faculty,
      }))

      if (facultyId) {
        return mapped.filter((t: any) => t.faculty_id === facultyId)
      }
      return mapped
    } catch {
      return local
    }
  },

  /**
   * Fetches all master timetable records (Admin view)
   */
  async getAllTimetableEntries(): Promise<TimetableEntry[]> {
    const local = getLocalTimetable().filter((t) => !t.is_deleted)

    if (!isSupabaseConfigured()) {
      return local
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
        .or('is_deleted.is.null,is_deleted.eq.false')
        .order('day_of_week', { ascending: true })
        .order('start_time', { ascending: true })

      if (error) return local

      return (data || []).map((t: any) => ({
        id: t.id,
        subject_id: t.subject_id,
        faculty_id: t.faculty_id,
        section: t.section || 'A',
        day_of_week: t.day_of_week,
        start_time: t.start_time,
        end_time: t.end_time,
        room: t.room,
        status: t.status || 'scheduled',
        week_number: t.week_number || 1,
        academic_term: t.academic_term || 'Spring 2026',
        notes: t.notes,
        is_deleted: Boolean(t.is_deleted),
        deleted_at: t.deleted_at,
        deleted_by: t.deleted_by,
        subject: t.subject,
        faculty: t.faculty,
      }))
    } catch {
      return local
    }
  },

  /**
   * Fetches soft-deleted timetable records for the Recycle Bin
   */
  async getDeletedTimetableEntries(): Promise<DeletedItemRecord[]> {
    const localDeleted = getLocalTimetable()
      .filter((t) => t.is_deleted)
      .map((t) => ({
        id: t.id,
        title: `${t.subject?.name || 'Class'} (${t.subject?.code || 'CS'}) - ${t.room}`,
        module: 'Timetable',
        deleted_at: t.deleted_at || new Date().toISOString(),
        deleted_by: t.deleted_by,
        deleted_by_name: t.deleted_by_name || 'Administrator',
        metadata: {
          Day: `Day ${t.day_of_week}`,
          Time: `${t.start_time} - ${t.end_time}`,
          Section: `Sec ${t.section}`,
        },
        originalItem: t,
      }))

    if (!isSupabaseConfigured()) {
      return localDeleted
    }

    try {
      const { data, error } = await supabase
        .from('timetable')
        .select(`
          *,
          subject:subjects(*)
        `)
        .eq('is_deleted', true)
        .order('deleted_at', { ascending: false })

      if (error) return localDeleted

      return (data || []).map((t: any) => ({
        id: t.id,
        title: `${t.subject?.name || 'Class'} (${t.subject?.code || 'CS'}) - ${t.room}`,
        module: 'Timetable',
        deleted_at: t.deleted_at || t.created_at,
        deleted_by: t.deleted_by,
        deleted_by_name: 'Administrator',
        metadata: {
          Day: `Day ${t.day_of_week}`,
          Time: `${t.start_time} - ${t.end_time}`,
          Section: `Sec ${t.section || 'A'}`,
        },
        originalItem: t,
      }))
    } catch {
      return localDeleted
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
    status?: any
    week_number?: number
    academic_term?: string
  }): Promise<{ success: boolean; entry?: TimetableEntry; error?: string }> {
    const local = getLocalTimetable()
    const clash = this.validateClassClash(entry, local)
    if (clash.hasClash) {
      return { success: false, error: clash.message }
    }

    const sub = MOCK_SUBJECTS.find((s) => s.id === entry.subject_id)
    const fac = MOCK_FACULTY.find((f) => f.id === entry.faculty_id)

    const newEntry: TimetableEntry = {
      id: `tt-${Date.now()}`,
      subject_id: entry.subject_id,
      day_of_week: entry.day_of_week,
      start_time: entry.start_time,
      end_time: entry.end_time,
      room: entry.room,
      section: entry.section,
      faculty_id: entry.faculty_id || 'fac-1',
      status: entry.status || 'scheduled',
      week_number: entry.week_number || 1,
      academic_term: entry.academic_term || 'Spring 2026',
      subject: sub,
      faculty: fac,
      is_deleted: false,
    }

    const updated = [...local, newEntry]
    saveLocalTimetable(updated)

    if (isSupabaseConfigured()) {
      try {
        const { data: inserted, error } = await (supabase.from('timetable') as any)
          .insert({
            subject_id: entry.subject_id,
            day_of_week: entry.day_of_week,
            start_time: entry.start_time,
            end_time: entry.end_time,
            room: entry.room,
            section: entry.section,
            faculty_id: entry.faculty_id || null,
            status: entry.status || 'scheduled',
            week_number: entry.week_number || 1,
            academic_term: entry.academic_term || 'Spring 2026',
            is_deleted: false,
          })
          .select(`*, subject:subjects(*), faculty:faculty(*, profile:profiles(*))`)
          .single()

        if (!error && inserted) {
          return { success: true, entry: inserted }
        }
      } catch {}
    }

    return { success: true, entry: newEntry }
  },

  /**
   * Publishes a batch of auto-generated timetable slots
   */
  async publishDraftBatch(slots: AutoScheduleSlot[]): Promise<{ success: boolean; count: number; error?: string }> {
    if (!slots || slots.length === 0) return { success: true, count: 0 }

    const local = getLocalTimetable()
    const newEntries: TimetableEntry[] = slots.map((s, idx) => ({
      id: `tt-batch-${Date.now()}-${idx}`,
      subject_id: s.subject_id,
      faculty_id: s.faculty_id,
      section: s.section,
      day_of_week: s.day_of_week,
      start_time: s.start_time,
      end_time: s.end_time,
      room: s.room,
      status: 'scheduled',
      academic_term: s.academic_term || 'Spring 2026',
      notes: s.topic_covered,
      subject: { id: s.subject_id, name: s.subject_name, code: s.subject_code, credits: 4, subject_type: 'theory' },
      is_deleted: false,
    }))

    saveLocalTimetable([...local, ...newEntries])

    if (isSupabaseConfigured()) {
      try {
        const payload = slots.map((s) => ({
          subject_id: s.subject_id,
          faculty_id: s.faculty_id,
          section: s.section,
          day_of_week: s.day_of_week,
          start_time: s.start_time,
          end_time: s.end_time,
          room: s.room,
          status: 'scheduled',
          academic_term: s.academic_term || 'Spring 2026',
          notes: s.topic_covered,
          is_deleted: false,
        }))

        const { error } = await (supabase.from('timetable') as any).insert(payload)
        if (error) return { success: false, count: 0, error: error.message }
      } catch (err: any) {
        return { success: false, count: 0, error: err.message }
      }
    }

    return { success: true, count: slots.length }
  },

  /**
   * Updates an existing timetable slot (e.g. reschedule, reassign room or faculty)
   */
  async updateTimetableEntry(
    id: string,
    updates: Partial<TimetableEntry>
  ): Promise<{ success: boolean; entry?: TimetableEntry; error?: string }> {
    const local = getLocalTimetable()
    const updated = local.map((t) => (t.id === id ? { ...t, ...updates } : t))
    saveLocalTimetable(updated)

    if (isSupabaseConfigured()) {
      try {
        const { data, error } = await (supabase.from('timetable') as any)
          .update(updates)
          .eq('id', id)
          .select(`*, subject:subjects(*), faculty:faculty(*, profile:profiles(*))`)
          .single()

        if (!error && data) {
          return { success: true, entry: data }
        }
      } catch (err: any) {
        return { success: false, error: err.message }
      }
    }

    return { success: true, entry: updated.find((t) => t.id === id) }
  },

  /**
   * Soft-deletes a timetable entry
   */
  async softDeleteTimetableEntry(id: string, userId?: string, userName?: string): Promise<boolean> {
    const local = getLocalTimetable()
    const updated = local.map((t) =>
      t.id === id
        ? {
            ...t,
            is_deleted: true,
            deleted_at: new Date().toISOString(),
            deleted_by: userId,
            deleted_by_name: userName,
          }
        : t
    )
    saveLocalTimetable(updated)

    if (isSupabaseConfigured()) {
      try {
        const { error } = await (supabase.from('timetable') as any)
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
   * Restores a soft-deleted timetable entry
   */
  async restoreTimetableEntry(id: string): Promise<boolean> {
    const local = getLocalTimetable()
    const updated = local.map((t) =>
      t.id === id ? { ...t, is_deleted: false, deleted_at: null, deleted_by: null } : t
    )
    saveLocalTimetable(updated)

    if (isSupabaseConfigured()) {
      try {
        const { error } = await (supabase.from('timetable') as any)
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
   * Permanently hard-deletes a timetable entry
   */
  async permanentDeleteTimetableEntry(id: string): Promise<boolean> {
    const local = getLocalTimetable().filter((t) => t.id !== id)
    saveLocalTimetable(local)

    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.from('timetable').delete().eq('id', id)
        return !error
      } catch {
        return true
      }
    }
    return true
  },

  /**
   * Subscribes to real-time timetable changes via Supabase channel
   */
  subscribeToTimetable(onUpdate: () => void): () => void {
    if (!isSupabaseConfigured()) {
      return () => {}
    }

    const channel = supabase
      .channel('public:timetable_realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'timetable' },
        () => {
          onUpdate()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  },
}
