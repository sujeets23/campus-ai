import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { auditService } from './auditService'
import type { StudyMaterial, LessonPlan, FacultyRemark } from '@/types'

const DEFAULT_MATERIALS: StudyMaterial[] = [
  {
    id: 'mat-1',
    title: 'Distributed Systems Lecture 1-4 Slides',
    description: 'Vector clocks, Lamport timestamps, and consensus proofs.',
    subject_id: 'sub-1',
    faculty_id: 'fac-1',
    topic: 'Logical Time & Clocks',
    content_type: 'pdf',
    file_url: 'https://storage.googleapis.com/campus-materials/distributed-sys.pdf',
    visibility: 'class',
    published_at: new Date().toISOString(),
    subject: { id: 'sub-1', name: 'Distributed Systems', code: 'CS601', credits: 4, subject_type: 'theory' },
  },
  {
    id: 'mat-2',
    title: 'Cloud Infrastructure Lab Manual (Spring 2026)',
    description: 'Kubernetes deployment topology, container orchestration, and Helm charts.',
    subject_id: 'sub-1',
    faculty_id: 'fac-1',
    topic: 'Container Orchestration',
    content_type: 'pdf',
    file_url: 'https://storage.googleapis.com/campus-materials/lab-manual.pdf',
    visibility: 'class',
    published_at: new Date().toISOString(),
    subject: { id: 'sub-1', name: 'Distributed Systems', code: 'CS601', credits: 4, subject_type: 'theory' },
  },
]

const DEFAULT_LESSON_PLANS: LessonPlan[] = [
  { id: 'lp-1', subject_id: 'sub-1', faculty_id: 'fac-1', section_id: 'sec-a', unit: 'Unit 1', topic: 'RPC & Message Passing Architectures', planned_date: '2026-02-10', completed_date: '2026-02-11', status: 'completed', notes: 'Demonstrated gRPC and Protobuf with live microservice demo' },
  { id: 'lp-2', subject_id: 'sub-1', faculty_id: 'fac-1', section_id: 'sec-a', unit: 'Unit 2', topic: 'Consensus: Paxos & Raft Protocols', planned_date: '2026-03-01', status: 'in_progress', notes: 'Leader election algorithm simulation' },
  { id: 'lp-3', subject_id: 'sub-1', faculty_id: 'fac-1', section_id: 'sec-a', unit: 'Unit 3', topic: 'Distributed Hash Tables (Chord & Kademlia)', planned_date: '2026-03-20', status: 'planned', notes: 'Consistent hashing and finger table routing' },
]

export const studyMaterialService = {
  // 1. STUDY MATERIALS
  async getMaterials(subjectId?: string, facultyId?: string): Promise<StudyMaterial[]> {
    if (!isSupabaseConfigured()) {
      return DEFAULT_MATERIALS
    }

    try {
      let query = (supabase.from('study_materials') as any)
        .select('*, subject:subjects(*), faculty:faculty(*)')
        .order('published_at', { ascending: false })

      if (subjectId) query = query.eq('subject_id', subjectId)
      if (facultyId && facultyId !== 'fac-1') query = query.eq('faculty_id', facultyId)

      const { data, error } = await query
      if (error || !data || data.length === 0) return DEFAULT_MATERIALS
      return data
    } catch {
      return DEFAULT_MATERIALS
    }
  },

  async uploadMaterial(material: Omit<StudyMaterial, 'id' | 'published_at'>): Promise<StudyMaterial> {
    const newM: StudyMaterial = {
      id: `mat-${Date.now()}`,
      ...material,
      published_at: new Date().toISOString(),
    }

    if (!isSupabaseConfigured()) {
      DEFAULT_MATERIALS.unshift(newM)
      return newM
    }

    try {
      const { data, error } = await (supabase.from('study_materials') as any)
        .insert({
          title: material.title,
          description: material.description,
          topic: material.topic,
          subject_id: material.subject_id,
          faculty_id: material.faculty_id || '00000000-0000-0000-0000-000000000201',
          content_type: material.content_type || 'pdf',
          file_url: material.file_url,
          visibility: material.visibility || 'class',
        })
        .select('*, subject:subjects(*)')
        .single()

      if (data) {
        await auditService.log('STUDY_MATERIAL_UPLOADED', 'study_materials', data.id, { title: material.title, topic: material.topic })
        return data
      }
      DEFAULT_MATERIALS.unshift(newM)
      return newM
    } catch {
      DEFAULT_MATERIALS.unshift(newM)
      return newM
    }
  },

  async deleteMaterial(id: string): Promise<void> {
    const idx = DEFAULT_MATERIALS.findIndex((m) => m.id === id)
    if (idx !== -1) DEFAULT_MATERIALS.splice(idx, 1)

    if (!isSupabaseConfigured()) return

    try {
      await (supabase.from('study_materials') as any).delete().eq('id', id)
      await auditService.log('STUDY_MATERIAL_DELETED', 'study_materials', id)
    } catch {}
  },

  // 2. LESSON PLANS
  async getLessonPlans(subjectId?: string, facultyId?: string): Promise<LessonPlan[]> {
    if (!isSupabaseConfigured()) {
      return DEFAULT_LESSON_PLANS
    }

    try {
      let query = (supabase.from('lesson_plans') as any)
        .select('*, subject:subjects(*)')
        .order('planned_date', { ascending: true })

      if (subjectId) query = query.eq('subject_id', subjectId)
      if (facultyId && facultyId !== 'fac-1') query = query.eq('faculty_id', facultyId)

      const { data, error } = await query
      if (error || !data || data.length === 0) return DEFAULT_LESSON_PLANS
      return data
    } catch {
      return DEFAULT_LESSON_PLANS
    }
  },

  async saveLessonPlan(plan: Omit<LessonPlan, 'id'> & { id?: string }): Promise<LessonPlan> {
    const newPlan: LessonPlan = { id: plan.id || `lp-${Date.now()}`, ...plan }

    if (!isSupabaseConfigured()) {
      return newPlan
    }

    try {
      if (plan.id) {
        const { data } = await (supabase.from('lesson_plans') as any)
          .update(plan)
          .eq('id', plan.id)
          .select()
          .single()
        return data || newPlan
      } else {
        const { data } = await (supabase.from('lesson_plans') as any)
          .insert(plan)
          .select()
          .single()
        return data || newPlan
      }
    } catch {
      return newPlan
    }
  },

  // 3. FACULTY REMARKS
  async getFacultyRemarks(studentId: string, facultyId?: string): Promise<FacultyRemark[]> {
    if (!isSupabaseConfigured()) return []

    try {
      let query = (supabase.from('faculty_remarks') as any)
        .select('*, faculty:faculty(full_name), subject:subjects(name, code)')
        .eq('student_id', studentId)
        .order('created_at', { ascending: false })

      if (facultyId) query = query.eq('faculty_id', facultyId)

      const { data, error } = await query
      if (error) throw error
      return data || []
    } catch {
      return []
    }
  },

  async addFacultyRemark(remark: Omit<FacultyRemark, 'id' | 'created_at'>): Promise<FacultyRemark> {
    const mockR: FacultyRemark = { id: `rem-${Date.now()}`, ...remark, created_at: new Date().toISOString() }
    if (!isSupabaseConfigured()) return mockR

    try {
      const { data, error } = await (supabase.from('faculty_remarks') as any)
        .insert(remark)
        .select('*, faculty:faculty(full_name), subject:subjects(name, code)')
        .single()

      if (error) throw error
      return data || mockR
    } catch {
      return mockR
    }
  },
}
