import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { auditService } from './auditService'
import type { StudyMaterial, LessonPlan, FacultyRemark } from '@/types'

export const studyMaterialService = {
  // 1. STUDY MATERIALS
  async getMaterials(subjectId?: string, facultyId?: string): Promise<StudyMaterial[]> {
    if (!isSupabaseConfigured()) {
      return [
        {
          id: 'mat-1',
          title: 'Distributed Systems Lecture 1-4 Slides',
          description: 'Vector clocks, Lamport timestamps, and consensus proofs.',
          subject_id: 'sub-1',
          faculty_id: facultyId || 'fac-1',
          topic: 'Logical Time & Clocks',
          content_type: 'pdf',
          file_url: 'https://example.com/lecture1.pdf',
          visibility: 'class',
          published_at: new Date().toISOString(),
          subject: { id: 'sub-1', name: 'Distributed Systems', code: 'CS601', credits: 4, subject_type: 'theory' },
        },
      ]
    }

    try {
      let query = (supabase.from('study_materials') as any)
        .select('*, subject:subjects(*), faculty:faculty(*)')
        .order('published_at', { ascending: false })

      if (subjectId) query = query.eq('subject_id', subjectId)
      if (facultyId) query = query.eq('faculty_id', facultyId)

      const { data, error } = await query
      if (error) throw error
      return data || []
    } catch {
      return []
    }
  },

  async uploadMaterial(material: Omit<StudyMaterial, 'id' | 'published_at'>): Promise<StudyMaterial> {
    if (!isSupabaseConfigured()) {
      return { id: `mat-${Date.now()}`, ...material, published_at: new Date().toISOString() }
    }

    const { data, error } = await (supabase.from('study_materials') as any)
      .insert(material)
      .select('*, subject:subjects(*)')
      .single()

    if (error) throw error
    await auditService.log('STUDY_MATERIAL_UPLOADED', 'study_materials', data.id, { title: material.title, topic: material.topic })
    return data
  },

  async deleteMaterial(id: string): Promise<void> {
    if (!isSupabaseConfigured()) return

    const { error } = await (supabase.from('study_materials') as any).delete().eq('id', id)
    if (error) throw error
    await auditService.log('STUDY_MATERIAL_DELETED', 'study_materials', id)
  },

  // 2. LESSON PLANS
  async getLessonPlans(subjectId?: string, facultyId?: string): Promise<LessonPlan[]> {
    if (!isSupabaseConfigured()) {
      return [
        { id: 'lp-1', subject_id: 'sub-1', faculty_id: facultyId || 'fac-1', section_id: 'sec-a', unit: 'Unit 1', topic: 'RPC & Message Passing Architectures', planned_date: '2025-02-10', completed_date: '2025-02-11', status: 'completed', notes: 'Demonstrated gRPC and Protobuf with live microservice demo' },
        { id: 'lp-2', subject_id: 'sub-1', faculty_id: facultyId || 'fac-1', section_id: 'sec-a', unit: 'Unit 2', topic: 'Consensus: Paxos & Raft Protocols', planned_date: '2025-03-01', status: 'in_progress', notes: 'Leader election algorithm simulation' },
        { id: 'lp-3', subject_id: 'sub-1', faculty_id: facultyId || 'fac-1', section_id: 'sec-a', unit: 'Unit 3', topic: 'Distributed Hash Tables (Chord & Kademlia)', planned_date: '2025-03-20', status: 'planned', notes: 'Consistent hashing and finger table routing' },
      ]
    }

    try {
      let query = (supabase.from('lesson_plans') as any)
        .select('*, subject:subjects(*)')
        .order('planned_date', { ascending: true })

      if (subjectId) query = query.eq('subject_id', subjectId)
      if (facultyId) query = query.eq('faculty_id', facultyId)

      const { data, error } = await query
      if (error) throw error
      return data || []
    } catch {
      return []
    }
  },

  async saveLessonPlan(plan: Omit<LessonPlan, 'id'> & { id?: string }): Promise<LessonPlan> {
    if (!isSupabaseConfigured()) {
      return { id: plan.id || `lp-${Date.now()}`, ...plan }
    }

    if (plan.id) {
      const { data, error } = await (supabase.from('lesson_plans') as any)
        .update(plan)
        .eq('id', plan.id)
        .select()
        .single()

      if (error) throw error
      return data
    } else {
      const { data, error } = await (supabase.from('lesson_plans') as any)
        .insert(plan)
        .select()
        .single()

      if (error) throw error
      return data
    }
  },

  // 3. FACULTY REMARKS
  async getFacultyRemarks(studentId: string): Promise<FacultyRemark[]> {
    if (!isSupabaseConfigured()) {
      return [
        { id: 'rem-1', student_id: studentId, faculty_id: 'fac-1', category: 'academic', remark: 'Strong analytical skills in distributed systems labs. Recommended for research honors.', is_private: true, created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 5).toISOString() },
      ]
    }

    try {
      const { data, error } = await (supabase.from('faculty_remarks') as any)
        .select('*, faculty:faculty(*)')
        .eq('student_id', studentId)
        .order('created_at', { ascending: false })

      if (error) throw error
      return data || []
    } catch {
      return []
    }
  },

  async addFacultyRemark(remark: Omit<FacultyRemark, 'id' | 'created_at'>): Promise<FacultyRemark> {
    if (!isSupabaseConfigured()) {
      return { id: `rem-${Date.now()}`, ...remark, created_at: new Date().toISOString() }
    }

    const { data, error } = await (supabase.from('faculty_remarks') as any)
      .insert(remark)
      .select('*, faculty:faculty(*)')
      .single()

    if (error) throw error
    await auditService.log('FACULTY_REMARK_ADDED', 'faculty_remarks', data.id, { student_id: remark.student_id, is_private: remark.is_private })
    return data
  },
}
