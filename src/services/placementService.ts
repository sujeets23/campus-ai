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

  /**
   * Applies for a placement drive with resume upload
   */
  async applyForPlacement(placementId: string, studentId: string, resumeUrl?: string): Promise<boolean> {
    if (!isSupabaseConfigured()) return true

    try {
      const { error } = await (supabase
        .from('placement_applications') as any)
        .upsert({
          placement_id: placementId,
          student_id: studentId,
          resume_url: resumeUrl || null,
          status: 'applied',
          applied_at: new Date().toISOString(),
        })

      return !error
    } catch {
      return false
    }
  },

  /**
   * Posts a new placement drive (Placement Officer & Admin)
   */
  async createPlacement(data: {
    company_name: string
    role: string
    package_lpa: number
    minimum_cgpa: number
    maximum_backlogs: number
    location: string
    work_mode: string
    description: string
    application_deadline: string
    required_skills: string[]
    eligible_departments?: string[]
  }): Promise<Placement | null> {
    if (!isSupabaseConfigured()) {
      const newP: Placement = {
        id: 'placement-' + Date.now(),
        company_id: 'comp-' + Date.now(),
        role: data.role,
        package_lpa: data.package_lpa,
        location: data.location,
        work_mode: data.work_mode as any,
        description: data.description,
        eligibility_criteria: {
          min_cgpa: data.minimum_cgpa,
          max_backlogs: data.maximum_backlogs,
          departments: data.eligible_departments || ['CSE', 'ECE'],
          courses: ['BTECH-CSE', 'BTECH-ECE'],
          semesters: [5, 6, 7, 8],
        },
        required_skills: data.required_skills,
        application_deadline: data.application_deadline,
        created_at: new Date().toISOString(),
        company: {
          id: 'comp-new',
          name: data.company_name,
          industry: 'Technology',
        },
      }
      MOCK_PLACEMENTS.unshift(newP)
      return newP
    }

    try {
      // 1. Check or insert company
      let companyId: string | null = null
      const { data: existingComp } = await (supabase
        .from('companies') as any)
        .select('id')
        .ilike('name', data.company_name)
        .maybeSingle()

      if (existingComp) {
        companyId = existingComp.id
      } else {
        const { data: newComp, error: compErr } = await (supabase
          .from('companies') as any)
          .insert({
            name: data.company_name,
            description: `${data.company_name} campus hiring`,
          })
          .select('id')
          .single()

        if (!compErr && newComp) {
          companyId = newComp.id
        }
      }

      if (!companyId) {
        // Fallback default company
        const { data: anyComp } = await (supabase.from('companies') as any).select('id').limit(1).single()
        companyId = anyComp?.id
      }

      const { data: inserted, error } = await (supabase
        .from('placements') as any)
        .insert({
          company_id: companyId,
          role: data.role,
          package: data.package_lpa,
          minimum_cgpa: data.minimum_cgpa,
          maximum_backlogs: data.maximum_backlogs,
          location: data.location,
          work_mode: data.work_mode,
          description: data.description,
          application_deadline: data.application_deadline,
          required_skills: data.required_skills,
          eligible_departments: data.eligible_departments || ['CSE', 'ECE'],
        })
        .select(`
          *,
          company:companies(*)
        `)
        .single()

      if (error || !inserted) {
        console.error('Error creating placement:', error)
        return null
      }

      return {
        id: inserted.id,
        company_id: inserted.company_id,
        role: inserted.role,
        package_lpa: Number(inserted.package),
        location: inserted.location,
        work_mode: inserted.work_mode,
        description: inserted.description,
        eligibility_criteria: {
          min_cgpa: Number(inserted.minimum_cgpa),
          max_backlogs: inserted.maximum_backlogs || 0,
          departments: inserted.eligible_departments || [],
          courses: ['BTECH-CSE', 'BTECH-ECE'],
          semesters: [5, 6, 7, 8],
        },
        required_skills: inserted.required_skills || [],
        application_deadline: inserted.application_deadline,
        created_at: inserted.created_at,
        company: inserted.company,
      }
    } catch (err) {
      console.error('Error in createPlacement:', err)
      return null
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
