import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { MOCK_PLACEMENTS, MOCK_PLACEMENT_APPLICATIONS } from '@/lib/mockData'
import type { Placement, PlacementApplication } from '@/types'

const PLACEMENTS_STORAGE_KEY = 'campusai_placements_drives'

function getLocalPlacements(): Placement[] {
  try {
    const saved = localStorage.getItem(PLACEMENTS_STORAGE_KEY)
    if (saved) return JSON.parse(saved)
  } catch {}
  return MOCK_PLACEMENTS
}

function saveLocalPlacements(placements: Placement[]) {
  try {
    localStorage.setItem(PLACEMENTS_STORAGE_KEY, JSON.stringify(placements))
  } catch {}
}

export const placementService = {
  async getPlacements(studentCgpa?: number, studentId?: string): Promise<Placement[]> {
    const local = getLocalPlacements()
    if (!isSupabaseConfigured()) return local

    try {
      const { data, error } = await supabase
        .from('placements')
        .select(`
          *,
          company:companies(*)
        `)
        .order('application_deadline', { ascending: true })

      if (error || !data || data.length === 0) return local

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
      return local
    }
  },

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
    company_type?: string
  }): Promise<Placement> {
    const newP: Placement = {
      id: 'placement-' + Date.now(),
      company_id: 'comp-' + Date.now(),
      role: data.role,
      package_lpa: data.package_lpa,
      package_ctc: `${data.package_lpa} LPA`,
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
      deadline: data.application_deadline,
      created_at: new Date().toISOString(),
      company: {
        id: 'comp-' + Date.now(),
        name: data.company_name,
        industry: data.company_type || 'Product-Based',
      },
    }

    const local = getLocalPlacements()
    saveLocalPlacements([newP, ...local])

    if (isSupabaseConfigured()) {
      try {
        await (supabase.from('placements') as any).insert({
          role: data.role,
          package: data.package_lpa,
          location: data.location,
          work_mode: data.work_mode,
          description: data.description,
          minimum_cgpa: data.minimum_cgpa,
          maximum_backlogs: data.maximum_backlogs,
          application_deadline: data.application_deadline,
          required_skills: data.required_skills,
          eligible_departments: data.eligible_departments,
        })
      } catch {}
    }

    return newP
  },

  async updatePlacement(id: string, updates: Partial<Placement>): Promise<void> {
    const local = getLocalPlacements()
    const updated = local.map((p) => (p.id === id ? { ...p, ...updates } : p))
    saveLocalPlacements(updated)

    if (isSupabaseConfigured()) {
      try {
        await (supabase.from('placements') as any).update(updates).eq('id', id)
      } catch {}
    }
  },

  async deletePlacement(id: string): Promise<boolean> {
    const local = getLocalPlacements()
    const filtered = local.filter((p) => p.id !== id)
    saveLocalPlacements(filtered)

    if (isSupabaseConfigured()) {
      try {
        await (supabase.from('placements') as any).delete().eq('id', id)
      } catch {}
    }
    return true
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
}
