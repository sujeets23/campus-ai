import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { MOCK_ASSIGNMENTS, MOCK_SUBMISSIONS } from '@/lib/mockData'
import type { Assignment, AssignmentSubmission } from '@/types'

export const assignmentService = {
  /**
   * Fetches all assignments with attached subjects and faculty
   */
  async getAssignments(subjectId?: string): Promise<Assignment[]> {
    if (!isSupabaseConfigured()) {
      return subjectId ? MOCK_ASSIGNMENTS.filter((a) => a.subject_id === subjectId) : MOCK_ASSIGNMENTS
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
        .order('due_date', { ascending: true })

      if (subjectId) {
        query = query.eq('subject_id', subjectId)
      }

      const { data, error } = await query

      if (error || !data || data.length === 0) {
        return subjectId ? MOCK_ASSIGNMENTS.filter((a) => a.subject_id === subjectId) : MOCK_ASSIGNMENTS
      }

      return (data as any[]).map((a: any) => ({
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
      }))
    } catch {
      return subjectId ? MOCK_ASSIGNMENTS.filter((a) => a.subject_id === subjectId) : MOCK_ASSIGNMENTS
    }
  },

  /**
   * Creates a new assignment (Faculty & Admin)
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
    if (!isSupabaseConfigured()) {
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
      }
      MOCK_ASSIGNMENTS.unshift(newAssign)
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

      if (error || !inserted) {
        console.error('Error creating assignment:', error)
        return null
      }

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
      }
    } catch (err) {
      console.error('Error in createAssignment:', err)
      return null
    }
  },

  /**
   * Fetches student submissions
   */
  async getSubmissionsForStudent(studentId: string): Promise<AssignmentSubmission[]> {
    if (!isSupabaseConfigured()) {
      return MOCK_SUBMISSIONS.filter((s) => s.student_id === studentId)
    }

    try {
      const { data, error } = await (supabase
        .from('assignment_submissions') as any)
        .select(`
          *,
          assignment:assignments(
            *,
            subject:subjects(*)
          )
        `)
        .eq('student_id', studentId)

      if (error || !data || data.length === 0) {
        return MOCK_SUBMISSIONS.filter((s) => s.student_id === studentId)
      }

      return (data as any[]).map((s: any) => ({
        id: s.id,
        assignment_id: s.assignment_id,
        student_id: s.student_id,
        file_url: s.file_url || '',
        submitted_at: s.submitted_at,
        status: s.status,
        marks: s.marks != null ? Number(s.marks) : undefined,
        feedback: s.feedback || undefined,
        assignment: s.assignment,
      }))
    } catch {
      return MOCK_SUBMISSIONS.filter((s) => s.student_id === studentId)
    }
  },

  /**
   * Fetches all submissions for faculty review
   */
  async getAllSubmissions(assignmentId?: string): Promise<AssignmentSubmission[]> {
    if (!isSupabaseConfigured()) {
      return assignmentId ? MOCK_SUBMISSIONS.filter((s) => s.assignment_id === assignmentId) : MOCK_SUBMISSIONS
    }

    try {
      let query = (supabase.from('assignment_submissions') as any)
        .select(`
          *,
          assignment:assignments(
            *,
            subject:subjects(*)
          ),
          student:students(
            *,
            profile:profiles(*)
          )
        `)
        .order('submitted_at', { ascending: false })

      if (assignmentId) {
        query = query.eq('assignment_id', assignmentId)
      }

      const { data, error } = await query

      if (error || !data) return []

      return (data as any[]).map((s: any) => ({
        id: s.id,
        assignment_id: s.assignment_id,
        student_id: s.student_id,
        file_url: s.file_url || '',
        submitted_at: s.submitted_at,
        status: s.status,
        marks: s.marks != null ? Number(s.marks) : undefined,
        feedback: s.feedback || undefined,
        assignment: s.assignment,
        student: s.student,
      }))
    } catch {
      return []
    }
  },

  /**
   * Submits an assignment
   */
  async submitAssignment(assignmentId: string, studentId: string, fileUrl?: string): Promise<boolean> {
    if (!isSupabaseConfigured()) return true

    try {
      const { error } = await (supabase
        .from('assignment_submissions') as any)
        .upsert({
          assignment_id: assignmentId,
          student_id: studentId,
          file_url: fileUrl || null,
          submitted_at: new Date().toISOString(),
          status: 'submitted',
        })

      return !error
    } catch {
      return false
    }
  },

  /**
   * Faculty grades a submission
   */
  async gradeSubmission(submissionId: string, marks: number, feedback?: string): Promise<boolean> {
    if (!isSupabaseConfigured()) return true

    try {
      const { error } = await (supabase
        .from('assignment_submissions') as any)
        .update({
          marks,
          feedback: feedback || '',
          status: 'graded',
          updated_at: new Date().toISOString(),
        })
        .eq('id', submissionId)

      return !error
    } catch {
      return false
    }
  },
}
