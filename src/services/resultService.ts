import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { MOCK_RESULTS, MOCK_SUBJECTS } from '@/lib/mockData'
import type { Result } from '@/types'

export const resultService = {
  async getStudentResults(studentId: string): Promise<Result[]> {
    if (!isSupabaseConfigured()) {
      return MOCK_RESULTS.filter((r) => r.student_id === studentId)
    }

    try {
      const { data, error } = await supabase
        .from('results')
        .select(`
          *,
          subject:subjects(*)
        `)
        .eq('student_id', studentId)
        .eq('published', true)
        .order('created_at', { ascending: false })

      if (error || !data || data.length === 0) {
        return MOCK_RESULTS.filter((r) => r.student_id === studentId)
      }

      return data.map((r: any) => ({
        id: r.id,
        student_id: r.student_id,
        subject_id: r.subject_id,
        semester: 5,
        internal_marks: Number(r.internal_marks),
        external_marks: Number(r.external_marks),
        total: Number(r.total_marks),
        max_total: 100,
        grade: r.grade,
        grade_point: Number(r.grade_point),
        subject: r.subject,
      }))
    } catch {
      return MOCK_RESULTS.filter((r) => r.student_id === studentId)
    }
  },

  calculateSGPA(results: Result[]): number {
    if (!results || results.length === 0) return 0.0

    let totalPoints = 0
    let totalCredits = 0

    results.forEach((r) => {
      const sub = MOCK_SUBJECTS.find((s) => s.id === r.subject_id)
      const credits = sub?.credits || 3
      totalPoints += r.grade_point * credits
      totalCredits += credits
    })

    return totalCredits > 0 ? Number((totalPoints / totalCredits).toFixed(2)) : 0.0
  },
}
