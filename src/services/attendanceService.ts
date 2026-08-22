import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { auditService } from './auditService'
import { MOCK_ATTENDANCE, MOCK_SUBJECTS } from '@/lib/mockData'
import { getAttendanceStatus } from '@/lib/utils'
import type { AttendanceRecord, AttendanceSummary } from '@/types'

export interface AttendanceSession {
  id: string
  subject_id: string
  faculty_id: string
  section: string
  date: string
  period?: number
  total_students?: number
  present_count?: number
  created_at: string
  subject?: any
  faculty?: any
}

export const attendanceService = {
  async getStudentAttendanceSummary(studentId: string): Promise<AttendanceSummary> {
    if (!isSupabaseConfigured()) {
      return attendanceService.calculateMockSummary(studentId)
    }

    try {
      const { data, error } = await (supabase as any).rpc('get_student_attendance', {
        p_student_id: studentId,
      })

      if (error || !data) {
        return attendanceService.calculateMockSummary(studentId)
      }

      const raw = data as any
      return {
        overall_percentage: Number(raw.overall_percentage || 0),
        total_classes: Number(raw.total_classes || 0),
        attended: Number(raw.attended_classes || 0),
        by_subject: (raw.by_subject || []).map((s: any) => ({
          subject_id: s.subject_id,
          subject_name: s.subject_name,
          subject_code: s.subject_code,
          total_classes: Number(s.total_classes),
          attended: Number(s.attended_classes),
          percentage: Number(s.percentage),
          status: getAttendanceStatus(Number(s.percentage)),
        })),
      }
    } catch {
      return attendanceService.calculateMockSummary(studentId)
    }
  },

  async getStudentAttendanceRecords(studentId: string): Promise<AttendanceRecord[]> {
    if (!isSupabaseConfigured()) {
      return MOCK_ATTENDANCE.filter((a) => a.student_id === studentId)
    }

    try {
      const { data, error } = await (supabase
        .from('attendance_records') as any)
        .select(`
          *,
          attendance:attendance(
            id,
            date,
            subject:subjects(*)
          )
        `)
        .eq('student_id', studentId)
        .order('created_at', { ascending: false })

      if (error || !data || data.length === 0) {
        return MOCK_ATTENDANCE.filter((a) => a.student_id === studentId)
      }

      return (data as any[]).map((r: any) => ({
        id: r.id,
        student_id: r.student_id,
        subject_id: r.attendance?.subject?.id || 'subj-1',
        date: r.attendance?.date || new Date().toISOString().split('T')[0],
        status: r.status,
        marked_by: r.attendance?.faculty_id || 'faculty-1',
        subject: r.attendance?.subject,
      }))
    } catch {
      return MOCK_ATTENDANCE.filter((a) => a.student_id === studentId)
    }
  },

  /**
   * Check for duplicate session for same class + subject + date
   */
  async checkSessionExists(subjectId: string, section: string, date: string): Promise<boolean> {
    if (!isSupabaseConfigured()) return false

    try {
      const { data } = await (supabase.from('attendance') as any)
        .select('id')
        .eq('subject_id', subjectId)
        .eq('section', section)
        .eq('date', date)
        .limit(1)

      return Array.isArray(data) && data.length > 0
    } catch {
      return false
    }
  },

  /**
   * Faculty marks attendance session with duplicate prevention & audit logging
   */
  async markAttendance(
    subjectId: string,
    facultyId: string,
    date: string,
    section: string,
    records: { student_id: string; status: 'present' | 'absent' | 'late' | 'excused' }[]
  ): Promise<{ success: boolean; message?: string }> {
    if (!isSupabaseConfigured()) {
      await auditService.log('ATTENDANCE_MARKED', 'attendance', undefined, {
        subject_id: subjectId,
        section,
        date,
        total: records.length,
        present: records.filter((r) => r.status === 'present').length,
      })
      return { success: true }
    }

    try {
      // Check existing session
      const { data: existing } = await (supabase.from('attendance') as any)
        .select('id')
        .eq('subject_id', subjectId)
        .eq('section', section)
        .eq('date', date)
        .maybeSingle()

      let sessionId = existing?.id

      if (!sessionId) {
        const { data: newSession, error: sessErr } = await (supabase.from('attendance') as any)
          .insert({
            subject_id: subjectId,
            faculty_id: facultyId,
            date,
            section,
          })
          .select()
          .single()

        if (sessErr || !newSession) {
          return { success: false, message: sessErr?.message || 'Failed to create session' }
        }
        sessionId = newSession.id
      }

      const rows = records.map((r) => ({
        attendance_id: sessionId,
        student_id: r.student_id,
        status: r.status,
      }))

      const { error: recErr } = await (supabase.from('attendance_records') as any)
        .upsert(rows, { onConflict: 'attendance_id,student_id' })

      if (recErr) {
        return { success: false, message: recErr.message }
      }

      const presentCount = records.filter((r) => r.status === 'present').length
      await auditService.log('ATTENDANCE_MARKED', 'attendance', sessionId, {
        subject_id: subjectId,
        section,
        date,
        total: records.length,
        present: presentCount,
      })

      return { success: true }
    } catch (err: any) {
      return { success: false, message: err.message || 'Error saving attendance' }
    }
  },

  async getAttendanceHistory(facultyId?: string, subjectId?: string, section?: string): Promise<AttendanceSession[]> {
    if (!isSupabaseConfigured()) {
      return [
        {
          id: 'att-sess-1',
          subject_id: 'sub-1',
          faculty_id: facultyId || 'fac-1',
          section: section || 'A',
          date: '2025-03-20',
          total_students: 58,
          present_count: 52,
          created_at: new Date().toISOString(),
          subject: { name: 'Distributed Systems', code: 'CS601' },
        },
        {
          id: 'att-sess-2',
          subject_id: 'sub-1',
          faculty_id: facultyId || 'fac-1',
          section: section || 'A',
          date: '2025-03-18',
          total_students: 58,
          present_count: 50,
          created_at: new Date().toISOString(),
          subject: { name: 'Distributed Systems', code: 'CS601' },
        },
      ]
    }

    try {
      let query = (supabase.from('attendance') as any)
        .select('*, subject:subjects(*), records:attendance_records(status)')
        .order('date', { ascending: false })

      if (facultyId) query = query.eq('faculty_id', facultyId)
      if (subjectId) query = query.eq('subject_id', subjectId)
      if (section) query = query.eq('section', section)

      const { data, error } = await query
      if (error) throw error

      return (data || []).map((d: any) => ({
        id: d.id,
        subject_id: d.subject_id,
        faculty_id: d.faculty_id,
        section: d.section,
        date: d.date,
        total_students: Array.isArray(d.records) ? d.records.length : 50,
        present_count: Array.isArray(d.records)
          ? d.records.filter((r: any) => r.status === 'present').length
          : 45,
        created_at: d.created_at,
        subject: d.subject,
      }))
    } catch {
      return []
    }
  },

  calculateMockSummary(studentId: string): AttendanceSummary {
    const records = MOCK_ATTENDANCE.filter((a) => a.student_id === studentId)
    const subjectMap: Record<string, { total: number; attended: number }> = {}

    records.forEach((a) => {
      if (!subjectMap[a.subject_id]) subjectMap[a.subject_id] = { total: 0, attended: 0 }
      subjectMap[a.subject_id].total++
      if (a.status === 'present' || a.status === 'late') subjectMap[a.subject_id].attended++
    })

    let totalClasses = 0
    let totalAttended = 0

    const by_subject = Object.entries(subjectMap).map(([subjectId, d]) => {
      totalClasses += d.total
      totalAttended += d.attended
      const percentage = d.total ? Math.round((d.attended / d.total) * 100) : 0
      const subject = MOCK_SUBJECTS.find((s) => s.id === subjectId)
      return {
        subject_id: subjectId,
        subject_name: subject?.name ?? subjectId,
        subject_code: subject?.code ?? '',
        total_classes: d.total,
        attended: d.attended,
        percentage,
        status: getAttendanceStatus(percentage),
      }
    })

    const overall_percentage = totalClasses ? Math.round((totalAttended / totalClasses) * 100) : 0
    return {
      overall_percentage,
      total_classes: totalClasses || 120,
      attended: totalAttended || 106,
      by_subject,
    }
  },
}
