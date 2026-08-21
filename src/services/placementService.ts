import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { MOCK_PLACEMENTS, MOCK_PLACEMENT_APPLICATIONS } from '@/lib/mockData'
import type { Placement, PlacementApplication } from '@/types'

export const placementService = {
  async getPlacements(studentCgpa?: number, studentId?: string): Promise<Placement[]> {
    if (!isSupabaseConfigured()) return MOCK_PLACEMENTS

    try {
      const { data, error } = await supabase
        .from('placements')
        .select(`
          *,
          company:companies(*)
        `)
        .order('application_deadline', { ascending: true })

      if (error || !data || data.length === 0) return MOCK_PLACEMENTS

      let appliedMap = new Map<string, string>()
      if (studentId) {
        const { data: apps } = await supabase
          .from('placement_applications')
          .select('placement_id, status')
          .eq('student_id', studentId)

        if (apps) {
          (apps as any[]).forEach((a) => appliedMap.set(a.placement_id, a.status))
        }
      }

      return (data as any[]).map((p: any) => {
        const isEligible = studentCgpa != null ? studentCgpa >= Number(p.minimum_cgpa) : true
        const isApplied = studentId ? appliedMap.has(p.id) : false
        const applicationStatus = studentId ? (appliedMap.get(p.id) as any) : undefined

        return {
          id: p.id,
          company_id: p.company_id,
          role: p.role,
          package_lpa: Number(p.package),
          location: p.location,
          work_mode: p.work_mode,
          description: p.description,
          eligibility_criteria: {
            min_cgpa: Number(p.minimum_cgpa),
            max_backlogs: p.maximum_backlogs || 0,
            departments: p.eligible_departments || [],
            courses: ['BTECH-CSE', 'BTECH-ECE'],
            semesters: [5, 6, 7, 8],
          },
          required_skills: p.required_skills || [],
          application_deadline: p.application_deadline,
          created_at: p.created_at,
          company: p.company,
          is_applied: isApplied,
          application_status: applicationStatus,
          is_eligible: isEligible,
        }
      })
    } catch {
      return MOCK_PLACEMENTS
    }
  },

  async applyForPlacement(placementId: string, studentId: string): Promise<boolean> {
    if (!isSupabaseConfigured()) return true

    try {
      const { error } = await (supabase
        .from('placement_applications') as any)
        .upsert({
          placement_id: placementId,
          student_id: studentId,
          status: 'applied',
          applied_at: new Date().toISOString(),
        })

      return !error
    } catch {
      return false
    }
  },

  async withdrawApplication(placementId: string, studentId: string): Promise<boolean> {
    if (!isSupabaseConfigured()) return true

    try {
      const { error } = await supabase
        .from('placement_applications')
        .delete()
        .eq('placement_id', placementId)
        .eq('student_id', studentId)

      return !error
    } catch {
      return false
    }
  },

  async getApplicationsForPlacement(placementId: string): Promise<PlacementApplication[]> {
    if (!isSupabaseConfigured()) {
      return MOCK_PLACEMENT_APPLICATIONS.filter((a) => a.placement_id === placementId)
    }

    try {
      const { data, error } = await supabase
        .from('placement_applications')
        .select('*')
        .eq('placement_id', placementId)

      if (error || !data) return []
      return (data as any[]).map((a: any) => ({
        id: a.id,
        placement_id: a.placement_id,
        student_id: a.student_id,
        applied_at: a.applied_at,
        status: a.status,
      }))
    } catch {
      return []
    }
  },
}
