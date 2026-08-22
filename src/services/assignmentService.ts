import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { MOCK_ASSIGNMENTS, MOCK_SUBMISSIONS } from '@/lib/mockData'
import type { Assignment, AssignmentSubmission, DeletedItemRecord } from '@/types'

const LOCAL_ASSIGNMENTS: Assignment[] = MOCK_ASSIGNMENTS.map((a) => ({ ...a, is_deleted: false }))

export const assignmentService = {
  /**
   * Fetches all non-deleted assignments
   */
  async getAssignments(subjectId?: string): Promise<Assignment[]> {
    const local = LOCAL_ASSIGNMENTS.filter((a) => !a.is_deleted && (!subjectId || a.subject_id === subjectId))

    if (!isSupabaseConfigured()) {
      return local
    }

    try {
      let query = supabase
        .from('assignments')
        .select(`
          *,
          subject:subjects(*),
          faculty:faculty(
            *,
            profile:profiles(*)
          )
        `)
        .or('is_deleted.is.null,is_deleted.eq.false')
        .order('due_date', { ascending: true })

      if (subjectId) {
        query = query.eq('subject_id', subjectId)
      }

      const { data, error } = await query
      if (error) return local

      return (data || []).map((a: any) => ({
        id: a.id,
        subject_id: a.subject_id,
        faculty_id: a.faculty_id,
        title: a.title,
        description: a.description,
        due_date: a.due_date,
        max_marks: Number(a.max_marks),
        attachment_url: a.attachment_url || undefined,
        created_at: a.created_at,
        subject: a.subject,
        faculty: a.faculty,
        section: 'A',
        is_deleted: Boolean(a.is_deleted),
        deleted_at: a.deleted_at,
        deleted_by: a.deleted_by,
      }))
    } catch {
      return local
    }
  },

  async getDeletedAssignments(): Promise<DeletedItemRecord[]> {
    const localDeleted: DeletedItemRecord[] = LOCAL_ASSIGNMENTS.filter((a) => a.is_deleted).map((a) => ({
      id: a.id,
      title: a.title,
      module: 'Assignments',
      deleted_at: a.deleted_at || new Date().toISOString(),
      deleted_by: a.deleted_by,
      deleted_by_name: 'Prof. Firdaus',
      metadata: { Subject: a.subject?.name, MaxMarks: a.max_marks, Due: a.due_date },
      originalItem: a,
    }))

    if (!isSupabaseConfigured()) return localDeleted

    try {
      const { data, error } = await supabase
        .from('assignments')
        .select(`
          *,
          subject:subjects(*)
        `)
        .eq('is_deleted', true)
        .order('deleted_at', { ascending: false })

      if (error) return localDeleted

      return (data || []).map((a: any) => ({
        id: a.id,
        title: a.title,
        module: 'Assignments',
        deleted_at: a.deleted_at || a.created_at,
        deleted_by: a.deleted_by,
        deleted_by_name: 'Prof. Firdaus',
        metadata: { Subject: a.subject?.name, MaxMarks: a.max_marks, Due: a.due_date },
        originalItem: a,
      }))
    } catch {
      return localDeleted
    }
  },

  /**
   * Creates a new assignment
   */
  async createAssignment(data: {
    subject_id: string
    faculty_id: string
    title: string
    description: string
    max_marks: number
    due_date: string
    attachment_url?: string
  }): Promise<Assignment | null> {
    const newAssign: Assignment = {
      id: 'assign-' + Date.now(),
      subject_id: data.subject_id,
      faculty_id: data.faculty_id,
      title: data.title,
      description: data.description,
      due_date: data.due_date,
      max_marks: data.max_marks,
      attachment_url: data.attachment_url,
      created_at: new Date().toISOString(),
      section: 'A',
      is_deleted: false,
    }

    if (!isSupabaseConfigured()) {
      LOCAL_ASSIGNMENTS.unshift(newAssign)
      return newAssign
    }

    try {
      const { data: inserted, error } = await (supabase
        .from('assignments') as any)
        .insert({
          subject_id: data.subject_id,
          faculty_id: data.faculty_id,
          title: data.title,
          description: data.description,
          max_marks: data.max_marks,
          due_date: data.due_date,
          attachment_url: data.attachment_url || null,
          is_deleted: false,
        })
        .select(`
          *,
          subject:subjects(*),
          faculty:faculty(
            *,
            profile:profiles(*)
          )
        `)
        .single()

      if (!error && inserted) {
        return {
          id: inserted.id,
          subject_id: inserted.subject_id,
          faculty_id: inserted.faculty_id,
          title: inserted.title,
          description: inserted.description,
          due_date: inserted.due_date,
          max_marks: Number(inserted.max_marks),
          attachment_url: inserted.attachment_url || undefined,
          created_at: inserted.created_at,
          subject: inserted.subject,
          faculty: inserted.faculty,
          section: 'A',
          is_deleted: false,
        }
      }
      LOCAL_ASSIGNMENTS.unshift(newAssign)
      return newAssign
    } catch {
      LOCAL_ASSIGNMENTS.unshift(newAssign)
      return newAssign
    }
  },

  async softDeleteAssignment(id: string, userId?: string): Promise<boolean> {
    const target = LOCAL_ASSIGNMENTS.find((a) => a.id === id)
    if (target) {
      target.is_deleted = true
      target.deleted_at = new Date().toISOString()
      target.deleted_by = userId
    }

    if (isSupabaseConfigured()) {
      try {
        const { error } = await (supabase.from('assignments') as any)
          .update({ is_deleted: true, deleted_at: new Date().toISOString(), deleted_by: userId || null })
          .eq('id', id)
        return !error
      } catch {
        return true
      }
    }
    return true
  },

  async restoreAssignment(id: string): Promise<boolean> {
    const target = LOCAL_ASSIGNMENTS.find((a) => a.id === id)
    if (target) {
      target.is_deleted = false
      target.deleted_at = null
      target.deleted_by = null
    }

    if (isSupabaseConfigured()) {
      try {
        const { error } = await (supabase.from('assignments') as any)
          .update({ is_deleted: false, deleted_at: null, deleted_by: null })
          .eq('id', id)
        return !error
      } catch {
        return true
      }
    }
    return true
  },

  async permanentDeleteAssignment(id: string): Promise<boolean> {
    const idx = LOCAL_ASSIGNMENTS.findIndex((a) => a.id === id)
    if (idx !== -1) LOCAL_ASSIGNMENTS.splice(idx, 1)

    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.from('assignments').delete().eq('id', id)
        return !error
      } catch {
        return true
      }
    }
    return true
  },

  async getSubmissionsForStudent(studentId: string): Promise<AssignmentSubmission[]> {
    if (!isSupabaseConfigured()) {
      return MOCK_SUBMISSIONS.filter((s) => s.student_id === studentId)
    }

    try {
      const { data, error } = await supabase
        .from('assignment_submissions')
        .select(`
          *,
          assignment:assignments(
            *,
            subject:subjects(*)
          )
        `)
        .eq('student_id', studentId)

      if (error) return MOCK_SUBMISSIONS.filter((s) => s.student_id === studentId)

      return (data || []).map((sub: any) => ({
        id: sub.id,
        assignment_id: sub.assignment_id,
        student_id: sub.student_id,
        submitted_at: sub.submitted_at,
        file_url: sub.submission_url,
        marks: sub.marks != null ? Number(sub.marks) : undefined,
        feedback: sub.feedback || undefined,
        status: sub.status,
        assignment: sub.assignment,
      }))
    } catch {
      return MOCK_SUBMISSIONS.filter((s) => s.student_id === studentId)
    }
  },

  async getAllSubmissions(assignmentId?: string): Promise<AssignmentSubmission[]> {
    if (!isSupabaseConfigured()) {
      return assignmentId
        ? MOCK_SUBMISSIONS.filter((s) => s.assignment_id === assignmentId)
        : MOCK_SUBMISSIONS
    }

    try {
      let query = supabase
        .from('assignment_submissions')
        .select(`
          *,
          student:students(
            *,
            profile:profiles(*)
          ),
          assignment:assignments(
            *,
            subject:subjects(*)
          )
        `)

      if (assignmentId) {
        query = query.eq('assignment_id', assignmentId)
      }

      const { data, error } = await query
      if (error) {
        return assignmentId
          ? MOCK_SUBMISSIONS.filter((s) => s.assignment_id === assignmentId)
          : MOCK_SUBMISSIONS
      }

      return (data || []).map((sub: any) => ({
        id: sub.id,
        assignment_id: sub.assignment_id,
        student_id: sub.student_id,
        submitted_at: sub.submitted_at,
        file_url: sub.submission_url,
        marks: sub.marks != null ? Number(sub.marks) : undefined,
        feedback: sub.feedback || undefined,
        status: sub.status,
        student: sub.student,
        assignment: sub.assignment,
      }))
    } catch {
      return assignmentId
        ? MOCK_SUBMISSIONS.filter((s) => s.assignment_id === assignmentId)
        : MOCK_SUBMISSIONS
    }
  },

  async submitAssignment(
    arg1: { assignment_id: string; student_id: string; file_url?: string } | string,
    studentId?: string,
    fileUrl?: string
  ): Promise<{ success: boolean; error?: string }> {
    const data =
      typeof arg1 === 'object'
        ? arg1
        : { assignment_id: arg1, student_id: studentId || '', file_url: fileUrl }
    if (!isSupabaseConfigured()) return { success: true }

    try {
      const { error } = await (supabase
        .from('assignment_submissions') as any)
        .upsert({
          assignment_id: data.assignment_id,
          student_id: data.student_id,
          submission_url: data.file_url || null,
          submitted_at: new Date().toISOString(),
          status: 'submitted',
        })

      return { success: !error, error: error?.message }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  },

  async gradeSubmission(
    submissionId: string,
    marks: number,
    feedback?: string
  ): Promise<{ success: boolean; error?: string }> {
    if (!isSupabaseConfigured()) return { success: true }

    try {
      const { error } = await (supabase
        .from('assignment_submissions') as any)
        .update({
          marks,
          feedback: feedback || null,
          status: 'graded',
        })
        .eq('id', submissionId)

      return { success: !error, error: error?.message }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  },
}
