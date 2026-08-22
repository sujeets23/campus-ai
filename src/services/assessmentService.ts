import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { auditService } from './auditService'
import type { Assessment, AssessmentMark } from '@/types'

export const assessmentService = {
  async getAssessments(facultyId?: string, subjectId?: string, sectionId?: string): Promise<Assessment[]> {
    if (!isSupabaseConfigured()) {
      return [
        {
          id: 'asm-1',
          name: 'Internal Assessment 1',
          type: 'internal',
          subject_id: 'sub-1',
          faculty_id: facultyId || 'fac-1',
          assessment_date: '2025-03-15',
          max_marks: 50,
          status: 'published',
          subject: { id: 'sub-1', name: 'Distributed Systems', code: 'CS601', credits: 4, subject_type: 'theory' },
        },
        {
          id: 'asm-2',
          name: 'Quiz 1: Concurrency & Locks',
          type: 'quiz',
          subject_id: 'sub-1',
          faculty_id: facultyId || 'fac-1',
          assessment_date: '2025-03-22',
          max_marks: 20,
          status: 'published',
          subject: { id: 'sub-1', name: 'Distributed Systems', code: 'CS601', credits: 4, subject_type: 'theory' },
        },
      ]
    }

    try {
      let query = (supabase.from('assessments') as any)
        .select('*, subject:subjects(*), faculty:faculty(*), section:sections(*)')
        .order('assessment_date', { ascending: false })

      if (facultyId) query = query.eq('faculty_id', facultyId)
      if (subjectId) query = query.eq('subject_id', subjectId)
      if (sectionId) query = query.eq('section_id', sectionId)

      const { data, error } = await query
      if (error) throw error
      return data || []
    } catch {
      return []
    }
  },

  async createAssessment(assessment: Omit<Assessment, 'id' | 'created_at'>): Promise<Assessment> {
    if (!isSupabaseConfigured()) {
      return { id: `asm-${Date.now()}`, ...assessment }
    }

    const { data, error } = await (supabase.from('assessments') as any)
      .insert(assessment)
      .select('*, subject:subjects(*)')
      .single()

    if (error) throw error
    await auditService.log('ASSESSMENT_CREATED', 'assessments', data.id, { name: assessment.name, max_marks: assessment.max_marks })
    return data
  },

  async updateAssessment(id: string, updates: Partial<Assessment>): Promise<void> {
    if (!isSupabaseConfigured()) return

    const { error } = await (supabase.from('assessments') as any)
      .update(updates)
      .eq('id', id)

    if (error) throw error
    await auditService.log('ASSESSMENT_UPDATED', 'assessments', id, updates)
  },

  async deleteAssessment(id: string): Promise<void> {
    if (!isSupabaseConfigured()) return

    const { error } = await (supabase.from('assessments') as any)
      .delete()
      .eq('id', id)

    if (error) throw error
    await auditService.log('ASSESSMENT_DELETED', 'assessments', id)
  },

  async getMarksForAssessment(assessmentId: string): Promise<AssessmentMark[]> {
    if (!isSupabaseConfigured()) {
      return [
        { id: 'mk-1', assessment_id: assessmentId, student_id: 'stu-1', marks_obtained: 44, remarks: 'Excellent derivation', student: { id: 'stu-1', roll_no: 'CS2022001', profile: { name: 'Firdaus Khan', email: 'firdaus@campusai.demo' } } as any },
        { id: 'mk-2', assessment_id: assessmentId, student_id: 'stu-2', marks_obtained: 38, remarks: 'Good work', student: { id: 'stu-2', roll_no: 'CS2022002', profile: { name: 'Arsh Sharma', email: 'arsh@campusai.demo' } } as any },
      ]
    }

    try {
      const { data, error } = await (supabase.from('assessment_marks') as any)
        .select('*, student:students(*, profile:profiles(*))')
        .eq('assessment_id', assessmentId)

      if (error) throw error
      return data || []
    } catch {
      return []
    }
  },

  async saveMarksBatch(marks: { assessment_id: string; student_id: string; marks_obtained: number; remarks?: string }[]): Promise<void> {
    if (!isSupabaseConfigured()) return

    const { error } = await (supabase.from('assessment_marks') as any)
      .upsert(marks, { onConflict: 'assessment_id,student_id' })

    if (error) throw error
    if (marks.length > 0) {
      await auditService.log('ASSESSMENT_MARKS_ENTERED', 'assessment_marks', marks[0].assessment_id, { count: marks.length })
    }
  },
}
