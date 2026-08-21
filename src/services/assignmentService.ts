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
