import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { auditService } from './auditService'
import type { StudyMaterial, LessonPlan, CourseSyllabusProgress, DeletedItemRecord } from '@/types'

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
    is_deleted: false,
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
    is_deleted: false,
    subject: { id: 'sub-1', name: 'Distributed Systems', code: 'CS601', credits: 4, subject_type: 'theory' },
  },
]

const DEFAULT_LESSON_PLANS: LessonPlan[] = [
  { id: 'lp-1', subject_id: 'sub-1', faculty_id: 'fac-1', section_id: 'sec-a', unit: 'Unit 1: Foundations', topic: 'RPC & Message Passing Architectures', planned_date: '2026-02-10', completed_date: '2026-02-11', status: 'completed', notes: 'Demonstrated gRPC and Protobuf with live microservice demo', is_deleted: false },
  { id: 'lp-2', subject_id: 'sub-1', faculty_id: 'fac-1', section_id: 'sec-a', unit: 'Unit 1: Foundations', topic: 'Logical Time, Lamport Timestamps & Vector Clocks', planned_date: '2026-02-18', completed_date: '2026-02-20', status: 'completed', notes: 'Causal ordering mathematical proofs', is_deleted: false },
  { id: 'lp-3', subject_id: 'sub-1', faculty_id: 'fac-1', section_id: 'sec-a', unit: 'Unit 2: Consensus', topic: 'Consensus: Paxos & Raft Protocols', planned_date: '2026-03-01', status: 'in_progress', notes: 'Leader election algorithm simulation and split brain handling', is_deleted: false },
  { id: 'lp-4', subject_id: 'sub-1', faculty_id: 'fac-1', section_id: 'sec-a', unit: 'Unit 2: Consensus', topic: 'Byzantine Fault Tolerance & Practical BFT', planned_date: '2026-03-10', status: 'planned', notes: 'Distributed state machine replication', is_deleted: false },
  { id: 'lp-5', subject_id: 'sub-1', faculty_id: 'fac-1', section_id: 'sec-a', unit: 'Unit 3: Storage', topic: 'Distributed Hash Tables (Chord & Kademlia)', planned_date: '2026-03-20', status: 'planned', notes: 'Consistent hashing and finger table routing', is_deleted: false },
  { id: 'lp-6', subject_id: 'sub-1', faculty_id: 'fac-1', section_id: 'sec-a', unit: 'Unit 3: Storage', topic: 'Google File System & Spanner Architecture', planned_date: '2026-03-28', status: 'planned', notes: 'TrueTime API and distributed transactions', is_deleted: false },
  { id: 'lp-7', subject_id: 'sub-1', faculty_id: 'fac-1', section_id: 'sec-a', unit: 'Unit 4: Coordination', topic: 'Apache ZooKeeper & Leader Election', planned_date: '2026-04-05', status: 'planned', notes: 'ZAB protocol and ephemerals', is_deleted: false },
]

export const studyMaterialService = {
  // ============================================================
  // 1. STUDY MATERIALS
  // ============================================================
  async getMaterials(subjectId?: string, facultyId?: string): Promise<StudyMaterial[]> {
    const local = DEFAULT_MATERIALS.filter((m) => !m.is_deleted)
    if (!isSupabaseConfigured()) {
      return local
    }

    try {
      let query = (supabase.from('study_materials') as any)
        .select('*, subject:subjects(*), faculty:faculty(*)')
        .or('is_deleted.is.null,is_deleted.eq.false')
        .order('published_at', { ascending: false })

      if (subjectId) query = query.eq('subject_id', subjectId)
      if (facultyId && facultyId !== 'fac-1') query = query.eq('faculty_id', facultyId)

      const { data, error } = await query
      if (error) return local
      return data || []
    } catch {
      return local
    }
  },

  async getDeletedMaterials(): Promise<DeletedItemRecord[]> {
    const localDeleted = DEFAULT_MATERIALS.filter((m) => m.is_deleted).map((m) => ({
      id: m.id,
      title: m.title,
      module: 'Course Materials',
      deleted_at: m.deleted_at || new Date().toISOString(),
      deleted_by: m.deleted_by,
      deleted_by_name: 'Prof. Firdaus',
      metadata: { Topic: m.topic, Type: m.content_type },
      originalItem: m,
    }))

    if (!isSupabaseConfigured()) {
      return localDeleted
    }

    try {
      const { data, error } = await (supabase.from('study_materials') as any)
        .select('*')
        .eq('is_deleted', true)
        .order('deleted_at', { ascending: false })

      if (error) return localDeleted

      return (data || []).map((m: any) => ({
        id: m.id,
        title: m.title,
        module: 'Course Materials',
        deleted_at: m.deleted_at || m.created_at,
        deleted_by: m.deleted_by,
        deleted_by_name: 'Prof. Firdaus',
        metadata: { Topic: m.topic, Type: m.content_type },
        originalItem: m,
      }))
    } catch {
      return localDeleted
    }
  },

  async uploadMaterial(material: Omit<StudyMaterial, 'id' | 'published_at'>): Promise<StudyMaterial> {
    const newM: StudyMaterial = {
      id: `mat-${Date.now()}`,
      ...material,
      published_at: new Date().toISOString(),
      is_deleted: false,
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
          is_deleted: false,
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

  async softDeleteMaterial(id: string, userId?: string): Promise<boolean> {
    const target = DEFAULT_MATERIALS.find((m) => m.id === id)
    if (target) {
      target.is_deleted = true
      target.deleted_at = new Date().toISOString()
      target.deleted_by = userId
    }

    if (isSupabaseConfigured()) {
      try {
        const { error } = await (supabase.from('study_materials') as any)
          .update({ is_deleted: true, deleted_at: new Date().toISOString(), deleted_by: userId || null })
          .eq('id', id)
        return !error
      } catch {
        return true
      }
    }
    return true
  },

  async restoreMaterial(id: string): Promise<boolean> {
    const target = DEFAULT_MATERIALS.find((m) => m.id === id)
    if (target) {
      target.is_deleted = false
      target.deleted_at = null
      target.deleted_by = null
    }

    if (isSupabaseConfigured()) {
      try {
        const { error } = await (supabase.from('study_materials') as any)
          .update({ is_deleted: false, deleted_at: null, deleted_by: null })
          .eq('id', id)
        return !error
      } catch {
        return true
      }
    }
    return true
  },

  async permanentDeleteMaterial(id: string): Promise<boolean> {
    const idx = DEFAULT_MATERIALS.findIndex((m) => m.id === id)
    if (idx !== -1) DEFAULT_MATERIALS.splice(idx, 1)

    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.from('study_materials').delete().eq('id', id)
        return !error
      } catch {
        return true
      }
    }
    return true
  },

  // ============================================================
  // 2. LESSON PLANS & SYLLABUS PROGRESS TRACKER
  // ============================================================
  async getLessonPlans(subjectId: string, facultyId?: string): Promise<LessonPlan[]> {
    const local = DEFAULT_LESSON_PLANS.filter(
      (p) => !p.is_deleted && (!subjectId || p.subject_id === subjectId)
    )

    if (!isSupabaseConfigured()) {
      return local
    }

    try {
      let query = (supabase.from('lesson_plans') as any)
        .select('*, subject:subjects(*)')
        .or('is_deleted.is.null,is_deleted.eq.false')
        .order('planned_date', { ascending: true })

      if (subjectId) query = query.eq('subject_id', subjectId)
      if (facultyId && facultyId !== 'fac-1') query = query.eq('faculty_id', facultyId)

      const { data, error } = await query
      if (error) return local
      return data || []
    } catch {
      return local
    }
  },

  /**
   * Aggregates syllabus covered vs pending metrics and hours estimations
   */
  async getCourseSyllabusProgress(subjectId: string = 'sub-1', facultyId?: string): Promise<CourseSyllabusProgress> {
    const plans = await this.getLessonPlans(subjectId, facultyId)
    const total_topics = plans.length
    const completed_topics = plans.filter((p) => p.status === 'completed').length
    const in_progress_topics = plans.filter((p) => p.status === 'in_progress').length
    const pending_topics = plans.filter((p) => p.status === 'planned').length
    const coverage_percentage = total_topics > 0 ? Math.round((completed_topics / total_topics) * 100) : 0
    // Standard estimation: 2 lecture hours per unit topic
    const estimated_hours_required = (pending_topics + in_progress_topics) * 2

    return {
      subject_id: subjectId,
      subject_name: 'Distributed Systems',
      subject_code: 'CS601',
      credits: 4,
      total_topics,
      completed_topics,
      in_progress_topics,
      pending_topics,
      coverage_percentage,
      estimated_hours_required,
      topics: plans,
    }
  },

  async getDeletedLessonPlans(): Promise<DeletedItemRecord[]> {
    const localDeleted = DEFAULT_LESSON_PLANS.filter((p) => p.is_deleted).map((p) => ({
      id: p.id,
      title: `${p.unit}: ${p.topic}`,
      module: 'Syllabus Planner',
      deleted_at: p.deleted_at || new Date().toISOString(),
      deleted_by: p.deleted_by,
      deleted_by_name: 'Prof. Firdaus',
      metadata: { Status: p.status, TargetDate: p.planned_date },
      originalItem: p,
    }))

    if (!isSupabaseConfigured()) {
      return localDeleted
    }

    try {
      const { data, error } = await (supabase.from('lesson_plans') as any)
        .select('*')
        .eq('is_deleted', true)
        .order('deleted_at', { ascending: false })

      if (error) return localDeleted

      return (data || []).map((p: any) => ({
        id: p.id,
        title: `${p.unit}: ${p.topic}`,
        module: 'Syllabus Planner',
        deleted_at: p.deleted_at || p.created_at,
        deleted_by: p.deleted_by,
        deleted_by_name: 'Prof. Firdaus',
        metadata: { Status: p.status, TargetDate: p.planned_date },
        originalItem: p,
      }))
    } catch {
      return localDeleted
    }
  },

  async saveLessonPlan(plan: Partial<LessonPlan> & { unit: string; topic: string; subject_id: string }): Promise<LessonPlan> {
    if (plan.id) {
      const existing = DEFAULT_LESSON_PLANS.find((p) => p.id === plan.id)
      if (existing) {
        Object.assign(existing, plan)
      }
    } else {
      const newP: LessonPlan = {
        id: `lp-${Date.now()}`,
        unit: plan.unit,
        topic: plan.topic,
        subject_id: plan.subject_id,
        faculty_id: plan.faculty_id || 'fac-1',
        section_id: plan.section_id || 'sec-a',
        planned_date: plan.planned_date || new Date().toISOString().slice(0, 10),
        status: plan.status || 'planned',
        notes: plan.notes,
        is_deleted: false,
      }
      DEFAULT_LESSON_PLANS.push(newP)
    }

    if (!isSupabaseConfigured()) {
      return (plan.id ? plan : DEFAULT_LESSON_PLANS[DEFAULT_LESSON_PLANS.length - 1]) as LessonPlan
    }

    try {
      if (plan.id && !plan.id.startsWith('lp-')) {
        const { data, error } = await (supabase.from('lesson_plans') as any)
          .update({
            unit: plan.unit,
            topic: plan.topic,
            planned_date: plan.planned_date,
            completed_date: plan.completed_date,
            status: plan.status,
            notes: plan.notes,
          })
          .eq('id', plan.id)
          .select('*')
          .single()

        if (!error && data) return data
      } else {
        const { data, error } = await (supabase.from('lesson_plans') as any)
          .insert({
            subject_id: plan.subject_id,
            faculty_id: plan.faculty_id || '00000000-0000-0000-0000-000000000201',
            section_id: plan.section_id || '00000000-0000-0000-0000-000000000001',
            unit: plan.unit,
            topic: plan.topic,
            planned_date: plan.planned_date,
            status: plan.status || 'planned',
            notes: plan.notes,
            is_deleted: false,
          })
          .select('*')
          .single()

        if (!error && data) return data
      }
    } catch {}

    return (plan.id ? plan : DEFAULT_LESSON_PLANS[DEFAULT_LESSON_PLANS.length - 1]) as LessonPlan
  },

  async softDeleteLessonPlan(id: string, userId?: string): Promise<boolean> {
    const target = DEFAULT_LESSON_PLANS.find((p) => p.id === id)
    if (target) {
      target.is_deleted = true
      target.deleted_at = new Date().toISOString()
      target.deleted_by = userId
    }

    if (isSupabaseConfigured()) {
      try {
        const { error } = await (supabase.from('lesson_plans') as any)
          .update({ is_deleted: true, deleted_at: new Date().toISOString(), deleted_by: userId || null })
          .eq('id', id)
        return !error
      } catch {
        return true
      }
    }
    return true
  },

  async restoreLessonPlan(id: string): Promise<boolean> {
    const target = DEFAULT_LESSON_PLANS.find((p) => p.id === id)
    if (target) {
      target.is_deleted = false
      target.deleted_at = null
      target.deleted_by = null
    }

    if (isSupabaseConfigured()) {
      try {
        const { error } = await (supabase.from('lesson_plans') as any)
          .update({ is_deleted: false, deleted_at: null, deleted_by: null })
          .eq('id', id)
        return !error
      } catch {
        return true
      }
    }
    return true
  },

  async permanentDeleteLessonPlan(id: string): Promise<boolean> {
    const idx = DEFAULT_LESSON_PLANS.findIndex((p) => p.id === id)
    if (idx !== -1) DEFAULT_LESSON_PLANS.splice(idx, 1)

    if (isSupabaseConfigured()) {
      try {
        const { error } = await supabase.from('lesson_plans').delete().eq('id', id)
        return !error
      } catch {
        return true
      }
    }
    return true
  },

  async deleteMaterial(id: string): Promise<boolean> {
    return this.softDeleteMaterial(id)
  },

  async addFacultyRemark(data: { student_id: string; faculty_id: string; category: string; remark: string; is_private?: boolean }): Promise<any> {
    if (!isSupabaseConfigured()) return { id: `rem-${Date.now()}`, ...data }
    try {
      const { data: inserted } = await (supabase.from('faculty_remarks') as any).insert(data).select().single()
      return inserted || { id: `rem-${Date.now()}`, ...data }
    } catch {
      return { id: `rem-${Date.now()}`, ...data }
    }
  },

  async getFacultyRemarks(studentId: string): Promise<any[]> {
    if (!isSupabaseConfigured()) return []
    try {
      const { data } = await (supabase.from('faculty_remarks') as any).select('*').eq('student_id', studentId)
      return data || []
    } catch {
      return []
    }
  },
}
