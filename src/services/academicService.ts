import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { auditService } from './auditService'
import type {
  Department,
  Course,
  Semester,
  Section,
  AcademicYear,
  Subject,
  FacultySubjectAssignment,
} from '@/types'
import { MOCK_DEPARTMENTS, MOCK_SUBJECTS } from '@/lib/mockData'

export const academicService = {
  // 1. DEPARTMENTS
  async getDepartments(): Promise<Department[]> {
    if (!isSupabaseConfigured()) return MOCK_DEPARTMENTS as Department[]

    try {
      const { data, error } = await (supabase.from('departments') as any)
        .select('*')
        .order('name', { ascending: true })

      if (error) throw error
      return (data || []).map((d: any) => ({
        id: d.id,
        name: d.name,
        code: d.code,
        description: d.description || '',
        hod_id: d.hod_name || '',
        created_at: d.created_at,
      }))
    } catch {
      return MOCK_DEPARTMENTS as Department[]
    }
  },

  async createDepartment(dept: Omit<Department, 'id'>): Promise<Department> {
    if (!isSupabaseConfigured()) {
      const newDept = { ...dept, id: `dept-${Date.now()}` }
      return newDept
    }

    const { data, error } = await (supabase.from('departments') as any)
      .insert({
        name: dept.name,
        code: dept.code.toUpperCase(),
        description: dept.description,
        hod_name: dept.hod_id,
      })
      .select()
      .single()

    if (error) throw error
    await auditService.log('DEPARTMENT_CREATED', 'departments', data.id, { name: dept.name, code: dept.code })
    return {
      id: data.id,
      name: data.name,
      code: data.code,
      description: data.description,
      hod_id: data.hod_name,
      created_at: data.created_at,
    }
  },

  async updateDepartment(id: string, updates: Partial<Department>): Promise<void> {
    if (!isSupabaseConfigured()) return

    const { error } = await (supabase.from('departments') as any)
      .update({
        name: updates.name,
        code: updates.code?.toUpperCase(),
        description: updates.description,
        hod_name: updates.hod_id,
      })
      .eq('id', id)

    if (error) throw error
    await auditService.log('DEPARTMENT_UPDATED', 'departments', id, updates)
  },

  async deleteDepartment(id: string): Promise<void> {
    if (!isSupabaseConfigured()) return

    const { error } = await (supabase.from('departments') as any).delete().eq('id', id)
    if (error) throw error
    await auditService.log('DEPARTMENT_DELETED', 'departments', id)
  },

  // 2. COURSES
  async getCourses(departmentId?: string): Promise<Course[]> {
    if (!isSupabaseConfigured()) {
      return [
        { id: 'c-cse-btech', name: 'B.Tech Computer Science & Engineering', code: 'BTECH-CSE', department_id: 'dept-cse', duration_years: 4, total_semesters: 8 },
        { id: 'c-ece-btech', name: 'B.Tech Electronics & Comm. Engg', code: 'BTECH-ECE', department_id: 'dept-ece', duration_years: 4, total_semesters: 8 },
        { id: 'c-me-btech', name: 'B.Tech Mechanical Engineering', code: 'dept-me', department_id: 'dept-me', duration_years: 4, total_semesters: 8 },
        { id: 'c-cse-mtech', name: 'M.Tech Artificial Intelligence', code: 'MTECH-AI', department_id: 'dept-cse', duration_years: 2, total_semesters: 4 },
      ]
    }

    try {
      let query = (supabase.from('courses') as any).select('*, department:departments(*)').order('name', { ascending: true })
      if (departmentId) {
        query = query.eq('department_id', departmentId)
      }
      const { data, error } = await query
      if (error) throw error

      return (data || []).map((c: any) => ({
        id: c.id,
        name: c.name,
        code: c.code,
        department_id: c.department_id,
        duration_years: c.duration ? parseInt(c.duration) || 4 : 4,
        duration: c.duration || '4 Years',
        total_semesters: 8,
        description: c.description || '',
        department: c.department,
        created_at: c.created_at,
      }))
    } catch {
      return []
    }
  },

  async createCourse(course: { name: string; code: string; department_id: string; duration?: string; description?: string }): Promise<Course> {
    if (!isSupabaseConfigured()) {
      return { id: `course-${Date.now()}`, ...course, duration_years: 4, total_semesters: 8 }
    }

    const { data, error } = await (supabase.from('courses') as any)
      .insert({
        name: course.name,
        code: course.code.toUpperCase(),
        department_id: course.department_id,
        duration: course.duration || '4 Years',
        description: course.description,
      })
      .select()
      .single()

    if (error) throw error
    await auditService.log('COURSE_CREATED', 'courses', data.id, { name: course.name, code: course.code })
    return {
      id: data.id,
      name: data.name,
      code: data.code,
      department_id: data.department_id,
      duration: data.duration,
      created_at: data.created_at,
    }
  },

  async updateCourse(id: string, updates: Partial<Course>): Promise<void> {
    if (!isSupabaseConfigured()) return

    const { error } = await (supabase.from('courses') as any)
      .update({
        name: updates.name,
        code: updates.code?.toUpperCase(),
        department_id: updates.department_id,
        duration: updates.duration,
        description: updates.description,
      })
      .eq('id', id)

    if (error) throw error
    await auditService.log('COURSE_UPDATED', 'courses', id, updates)
  },

  async deleteCourse(id: string): Promise<void> {
    if (!isSupabaseConfigured()) return

    const { error } = await (supabase.from('courses') as any).delete().eq('id', id)
    if (error) throw error
    await auditService.log('COURSE_DELETED', 'courses', id)
  },

  // 3. SEMESTERS
  async getSemesters(): Promise<Semester[]> {
    if (!isSupabaseConfigured()) {
      return Array.from({ length: 8 }).map((_, i) => ({
        id: `sem-${i + 1}`,
        name: `Semester ${i + 1}`,
        year: Math.ceil((i + 1) / 2),
        semester_number: i + 1,
        status: i + 1 === 6 ? 'active' : i + 1 < 6 ? 'completed' : 'upcoming',
      }))
    }

    try {
      const { data, error } = await (supabase.from('semesters') as any)
        .select('*')
        .order('semester_number', { ascending: true })

      if (error) throw error
      return (data || []).map((s: any) => ({
        id: s.id,
        name: s.name,
        year: s.year,
        semester_number: s.semester_number,
        start_date: s.start_date,
        end_date: s.end_date,
        status: s.status,
      }))
    } catch {
      return []
    }
  },

  // 4. SECTIONS
  async getSections(courseId?: string, semesterId?: string): Promise<Section[]> {
    if (!isSupabaseConfigured()) {
      return [
        { id: 'sec-a', name: 'A', course_id: 'c-cse-btech', semester_id: 'sem-6', department_id: 'dept-cse', academic_year: '2024-2025' },
        { id: 'sec-b', name: 'B', course_id: 'c-cse-btech', semester_id: 'sem-6', department_id: 'dept-cse', academic_year: '2024-2025' },
        { id: 'sec-c', name: 'C', course_id: 'c-cse-btech', semester_id: 'sem-6', department_id: 'dept-cse', academic_year: '2024-2025' },
      ]
    }

    try {
      let query = (supabase.from('sections') as any).select('*, course:courses(*), department:departments(*), semester:semesters(*)').order('name', { ascending: true })
      if (courseId) query = query.eq('course_id', courseId)
      if (semesterId) query = query.eq('semester_id', semesterId)

      const { data, error } = await query
      if (error) throw error
      return (data || []).map((sec: any) => ({
        id: sec.id,
        name: sec.name,
        course_id: sec.course_id,
        semester_id: sec.semester_id,
        department_id: sec.department_id,
        academic_year: sec.academic_year,
        course: sec.course,
        department: sec.department,
        semester: sec.semester,
      }))
    } catch {
      return []
    }
  },

  async createSection(section: { name: string; course_id: string; semester_id: string; department_id: string; academic_year: string }): Promise<Section> {
    if (!isSupabaseConfigured()) {
      return { id: `sec-${Date.now()}`, ...section }
    }

    const { data, error } = await (supabase.from('sections') as any)
      .insert({
        name: section.name.toUpperCase(),
        course_id: section.course_id,
        semester_id: section.semester_id,
        department_id: section.department_id,
        academic_year: section.academic_year,
      })
      .select()
      .single()

    if (error) throw error
    await auditService.log('SECTION_CREATED', 'sections', data.id, section)
    return data
  },

  // 5. ACADEMIC YEARS
  async getAcademicYears(): Promise<AcademicYear[]> {
    if (!isSupabaseConfigured()) {
      return [
        { id: 'ay-2024-25', year_name: '2024-2025', start_date: '2024-07-01', end_date: '2025-06-30', is_current: true, status: 'active' },
        { id: 'ay-2025-26', year_name: '2025-2026', start_date: '2025-07-01', end_date: '2026-06-30', is_current: false, status: 'active' },
      ]
    }

    try {
      const { data, error } = await (supabase.from('academic_years') as any)
        .select('*')
        .order('year_name', { ascending: false })

      if (error) throw error
      return data || []
    } catch {
      return [
        { id: 'ay-2024-25', year_name: '2024-2025', start_date: '2024-07-01', end_date: '2025-06-30', is_current: true, status: 'active' },
      ]
    }
  },

  async setAcademicYearCurrent(id: string): Promise<void> {
    if (!isSupabaseConfigured()) return

    await (supabase.from('academic_years') as any).update({ is_current: false }).neq('id', id)
    await (supabase.from('academic_years') as any).update({ is_current: true }).eq('id', id)
    await auditService.log('ACADEMIC_YEAR_SET_CURRENT', 'academic_years', id)
  },

  // 6. SUBJECTS
  async getSubjects(courseId?: string, semester?: number): Promise<Subject[]> {
    if (!isSupabaseConfigured()) return MOCK_SUBJECTS as Subject[]

    try {
      let query = (supabase.from('subjects') as any).select('*, department:departments(*), course:courses(*)').order('code', { ascending: true })
      if (courseId) query = query.eq('course_id', courseId)
      if (semester) query = query.eq('semester', semester)

      const { data, error } = await query
      if (error) throw error

      return (data || []).map((s: any) => ({
        id: s.id,
        name: s.name,
        code: s.code,
        department_id: s.department_id,
        course_id: s.course_id,
        semester: s.semester || 1,
        credits: s.credits,
        subject_type: s.subject_type || 'theory',
        department: s.department,
        course: s.course,
        created_at: s.created_at,
      }))
    } catch {
      return MOCK_SUBJECTS as Subject[]
    }
  },

  async createSubject(subject: { name: string; code: string; department_id: string; course_id: string; semester: number; credits: number; subject_type: 'theory' | 'lab' | 'elective' }): Promise<Subject> {
    if (!isSupabaseConfigured()) {
      return { id: `subj-${Date.now()}`, ...subject }
    }

    const { data, error } = await (supabase.from('subjects') as any)
      .insert({
        name: subject.name,
        code: subject.code.toUpperCase(),
        department_id: subject.department_id,
        course_id: subject.course_id,
        credits: subject.credits,
        subject_type: subject.subject_type,
      })
      .select()
      .single()

    if (error) throw error
    await auditService.log('SUBJECT_CREATED', 'subjects', data.id, { name: subject.name, code: subject.code })
    return data
  },

  async updateSubject(id: string, updates: Partial<Subject>): Promise<void> {
    if (!isSupabaseConfigured()) return

    const { error } = await (supabase.from('subjects') as any)
      .update({
        name: updates.name,
        code: updates.code?.toUpperCase(),
        department_id: updates.department_id,
        course_id: updates.course_id,
        credits: updates.credits,
        subject_type: updates.subject_type,
      })
      .eq('id', id)

    if (error) throw error
    await auditService.log('SUBJECT_UPDATED', 'subjects', id, updates)
  },

  async deleteSubject(id: string): Promise<void> {
    if (!isSupabaseConfigured()) return

    const { error } = await (supabase.from('subjects') as any).delete().eq('id', id)
    if (error) throw error
    await auditService.log('SUBJECT_DELETED', 'subjects', id)
  },

  // 7. FACULTY ASSIGNMENTS
  async getFacultyAssignments(facultyId?: string): Promise<FacultySubjectAssignment[]> {
    if (!isSupabaseConfigured()) {
      return [
        {
          id: 'fa-1',
          faculty_id: 'fac-1',
          subject_id: 'sub-1',
          section_id: 'sec-a',
          academic_year: '2024-2025',
          subject: { id: 'sub-1', name: 'Distributed Systems', code: 'CS601', credits: 4, subject_type: 'theory' },
          section: { id: 'sec-a', name: 'A', course_id: 'c-cse-btech', semester_id: 'sem-6', department_id: 'dept-cse', academic_year: '2024-2025' },
        },
      ]
    }

    try {
      let query = (supabase.from('faculty_subjects') as any).select('*, faculty:faculty(*), subject:subjects(*), section:sections(*)').order('created_at', { ascending: false })
      if (facultyId) query = query.eq('faculty_id', facultyId)

      const { data, error } = await query
      if (error) throw error
      return data || []
    } catch {
      return []
    }
  },

  async assignFacultyToClass(assignment: { faculty_id: string; subject_id: string; section_id: string; academic_year: string }): Promise<FacultySubjectAssignment> {
    if (!isSupabaseConfigured()) {
      return { id: `fa-${Date.now()}`, ...assignment }
    }

    const { data, error } = await (supabase.from('faculty_subjects') as any)
      .insert(assignment)
      .select('*, faculty:faculty(*), subject:subjects(*), section:sections(*)')
      .single()

    if (error) throw error
    await auditService.log('FACULTY_ASSIGNED_TO_CLASS', 'faculty_subjects', data.id, assignment)
    return data
  },

  async removeFacultyAssignment(id: string): Promise<void> {
    if (!isSupabaseConfigured()) return

    const { error } = await (supabase.from('faculty_subjects') as any).delete().eq('id', id)
    if (error) throw error
    await auditService.log('FACULTY_ASSIGNMENT_REMOVED', 'faculty_subjects', id)
  },
}
