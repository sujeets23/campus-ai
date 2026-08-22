import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { MOCK_PLACEMENTS, MOCK_PLACEMENT_APPLICATIONS } from '@/lib/mockData'
import type { Placement, PlacementApplication, DeletedItemRecord } from '@/types'

const PLACEMENTS_STORAGE_KEY = 'campusai_placements_drives'

function getLocalPlacements(): Placement[] {
  try {
    const saved = localStorage.getItem(PLACEMENTS_STORAGE_KEY)
    if (saved) return JSON.parse(saved)
  } catch {}
  return MOCK_PLACEMENTS.map((p) => ({ ...p, is_deleted: false }))
}

function saveLocalPlacements(placements: Placement[]) {
  try {
    localStorage.setItem(PLACEMENTS_STORAGE_KEY, JSON.stringify(placements))
  } catch {}
}

export const placementService = {
  async getPlacements(studentCgpa?: number, studentId?: string): Promise<Placement[]> {
    const local = getLocalPlacements().filter((p) => !p.is_deleted)
    if (!isSupabaseConfigured()) return local

    try {
      const { data, error } = await supabase
        .from('placements')
        .select(`
          *,
          company:companies(*)
        `)
        .or('is_deleted.is.null,is_deleted.eq.false')
        .order('application_deadline', { ascending: true })

      if (error) return local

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

      return (data || []).map((p: any) => {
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
          is_deleted: Boolean(p.is_deleted),
          deleted_at: p.deleted_at,
          deleted_by: p.deleted_by,
        }
      })
    } catch {
      return local
    }
  },

  async getDeletedPlacements(): Promise<DeletedItemRecord[]> {
    const localDeleted = getLocalPlacements()
      .filter((p) => p.is_deleted)
      .map((p) => ({
        id: p.id,
        title: `${p.role} at ${p.company?.name || 'Recruiter'}`,
        module: 'Placement Drives',
        deleted_at: p.deleted_at || new Date().toISOString(),
        deleted_by: p.deleted_by,
        deleted_by_name: 'Placement Officer',
        metadata: { CTC: `${p.package_lpa} LPA`, Location: p.location },
        originalItem: p,
      }))

    if (!isSupabaseConfigured()) return localDeleted

    try {
      const { data, error } = await supabase
        .from('placements')
        .select(`*, company:companies(*)`)
        .eq('is_deleted', true)
        .order('deleted_at', { ascending: false })

      if (error) return localDeleted

      return (data || []).map((p: any) => ({
        id: p.id,
        title: `${p.role} at ${p.company?.name || 'Recruiter'}`,
        module: 'Placement Drives',
        deleted_at: p.deleted_at || p.created_at,
        deleted_by: p.deleted_by,
        deleted_by_name: 'Placement Officer',
        metadata: { CTC: `${p.package} LPA`, Location: p.location },
        originalItem: p,
      }))
    } catch {
      return localDeleted
    }
  },

  async softDeletePlacement(id: string, userId?: string): Promise<boolean> {
    const local = getLocalPlacements()
    const updated = local.map((p) =>
      p.id === id ? { ...p, is_deleted: true, deleted_at: new Date().toISOString(), deleted_by: userId } : p
    )
    saveLocalPlacements(updated)

    if (isSupabaseConfigured()) {
      try {
        const { error } = await (supabase.from('placements') as any)
          .update({ is_deleted: true, deleted_at: new Date().toISOString(), deleted_by: userId || null })
          .eq('id', id)
        return !error
      } catch {
        return true
      }
    }
    return true
  },

  async restorePlacement(id: string): Promise<boolean> {
    const local = getLocalPlacements()
    const updated = local.map((p) =>
      p.id === id ? { ...p, is_deleted: false, deleted_at: null, deleted_by: null } : p
    )
    saveLocalPlacements(updated)

    if (isSupabaseConfigured()) {
      try {
        const { error } = await (supabase.from('placements') as any)
          .update({ is_deleted: false, deleted_at: null, deleted_by: null })
          .eq('id', id)
        return !error
      } catch {
        return true
      }
    }
    return true
  },

  async permanentDeletePlacement(id: string): Promise<boolean> {
    const local = getLocalPlacements().filter((p) => p.id !== id)
    saveLocalPlacements(local)

    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.from('placements').delete().eq('id', id)
        return !error
      } catch {
        return true
      }
    }
    return true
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

  async getApplications(studentId?: string): Promise<PlacementApplication[]> {
    if (!isSupabaseConfigured()) {
      return studentId
        ? MOCK_PLACEMENT_APPLICATIONS.filter((a) => a.student_id === studentId)
        : MOCK_PLACEMENT_APPLICATIONS
    }

    try {
      let query = supabase
        .from('placement_applications')
        .select(`
          *,
          placement:placements(
            *,
            company:companies(*)
          )
        `)
        .order('applied_at', { ascending: false })

      if (studentId) {
        query = query.eq('student_id', studentId)
      }

      const { data, error } = await query
      if (error) {
        return studentId
          ? MOCK_PLACEMENT_APPLICATIONS.filter((a) => a.student_id === studentId)
          : MOCK_PLACEMENT_APPLICATIONS
      }

      return (data || []).map((app: any) => ({
        id: app.id,
        placement_id: app.placement_id,
        student_id: app.student_id,
        applied_at: app.applied_at,
        status: app.status,
        placement: app.placement
          ? {
              ...app.placement,
              package_lpa: Number(app.placement.package),
              company: app.placement.company,
              eligibility_criteria: {
                min_cgpa: Number(app.placement.minimum_cgpa),
                max_backlogs: app.placement.maximum_backlogs || 0,
                departments: app.placement.eligible_departments || [],
                courses: ['BTECH-CSE'],
                semesters: [6],
              },
            }
          : undefined,
      }))
    } catch {
      return studentId
        ? MOCK_PLACEMENT_APPLICATIONS.filter((a) => a.student_id === studentId)
        : MOCK_PLACEMENT_APPLICATIONS
    }
  },

  async createPlacement(data: any): Promise<any> {
    const local = getLocalPlacements()
    const newP: Placement = {
      id: `plc-${Date.now()}`,
      company_id: data.company_id || 'comp-1',
      role: data.role || data.title,
      package_lpa: Number(data.package_lpa || data.package || 10),
      location: data.location || 'Bangalore',
      work_mode: data.work_mode || 'hybrid',
      description: data.description || '',
      eligibility_criteria: data.eligibility_criteria || {
        min_cgpa: Number(data.min_cgpa || 7.0),
        max_backlogs: 0,
        departments: ['CSE'],
        courses: ['BTECH-CSE'],
        semesters: [6],
      },
      required_skills: data.required_skills || [],
      application_deadline: data.application_deadline || data.deadline || new Date().toISOString(),
      created_at: new Date().toISOString(),
      is_deleted: false,
    }
    local.unshift(newP)
    saveLocalPlacements(local)

    if (isSupabaseConfigured()) {
      try {
        const { data: inserted } = await (supabase.from('placements') as any)
          .insert({
            company_id: newP.company_id,
            role: newP.role,
            package: newP.package_lpa,
            location: newP.location,
            work_mode: newP.work_mode,
            description: newP.description,
            minimum_cgpa: newP.eligibility_criteria.min_cgpa,
            application_deadline: newP.application_deadline,
            is_deleted: false,
          })
          .select()
          .single()
        return inserted || newP
      } catch {
        return newP
      }
    }
    return newP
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
