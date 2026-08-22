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

const DEFAULT_COURSES: Course[] = [
  { id: 'c-cse-btech', name: 'B.Tech Computer Science & Engineering', code: 'BTECH-CSE', department_id: 'dept-cse', duration_years: 4, total_semesters: 8 },
  { id: 'c-ece-btech', name: 'B.Tech Electronics & Comm. Engg', code: 'BTECH-ECE', department_id: 'dept-ece', duration_years: 4, total_semesters: 8 },
  { id: 'c-me-btech', name: 'B.Tech Mechanical Engineering', code: 'BTECH-ME', department_id: 'dept-me', duration_years: 4, total_semesters: 8 },
  { id: 'c-cse-mtech', name: 'M.Tech Artificial Intelligence', code: 'MTECH-AI', department_id: 'dept-cse', duration_years: 2, total_semesters: 4 },
]

const DEFAULT_SEMESTERS: Semester[] = Array.from({ length: 8 }).map((_, i) => ({
  id: `sem-${i + 1}`,
  name: `Semester ${i + 1}`,
  year: Math.ceil((i + 1) / 2),
  semester_number: i + 1,
  status: i + 1 === 6 ? 'active' : i + 1 < 6 ? 'completed' : 'upcoming',
}))

const DEFAULT_SECTIONS: Section[] = [
  { id: 'sec-a', name: 'A', course_id: 'c-cse-btech', semester_id: 'sem-6', department_id: 'dept-cse', academic_year: '2024-2025' },
  { id: 'sec-b', name: 'B', course_id: 'c-cse-btech', semester_id: 'sem-6', department_id: 'dept-cse', academic_year: '2024-2025' },
  { id: 'sec-c', name: 'C', course_id: 'c-cse-btech', semester_id: 'sem-6', department_id: 'dept-cse', academic_year: '2024-2025' },
]

const DEFAULT_ACADEMIC_YEARS: AcademicYear[] = [
  { id: 'ay-1', year_name: '2024-2025', start_date: '2024-07-01', end_date: '2025-06-30', is_current: true, status: 'active', created_at: new Date().toISOString() },
  { id: 'ay-2', year_name: '2025-2026', start_date: '2025-07-01', end_date: '2026-06-30', is_current: false, status: 'active', created_at: new Date().toISOString() },
]

export const academicService = {
  // 1. DEPARTMENTS
  async getDepartments(): Promise<Department[]> {
    if (!isSupabaseConfigured()) return MOCK_DEPARTMENTS as Department[]

    try {
      const { data, error } = await (supabase.from('departments') as any)
        .select('*')
        .order('name', { ascending: true })

      if (error || !data || data.length === 0) return MOCK_DEPARTMENTS as Department[]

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
    const newDept = { ...dept, id: `dept-${Date.now()}` }
    if (!isSupabaseConfigured()) {
      return newDept
    }

    try {
      const { data, error } = await (supabase.from('departments') as any)
        .insert({
          name: dept.name,
          code: dept.code.toUpperCase(),
          description: dept.description,
          hod_name: dept.hod_id,
        })
        .select()
        .single()

      if (data) {
        await auditService.log('DEPARTMENT_CREATED', 'departments', data.id, { name: dept.name, code: dept.code })
        return {
          id: data.id,
          name: data.name,
          code: data.code,
          description: data.description,
          hod_id: data.hod_name,
          created_at: data.created_at,
        }
      }
      return newDept
    } catch {
      return newDept
    }
  },

  async updateDepartment(id: string, updates: Partial<Department>): Promise<void> {
    if (!isSupabaseConfigured()) return
    try {
      await (supabase.from('departments') as any)
        .update({
          name: updates.name,
          code: updates.code?.toUpperCase(),
          description: updates.description,
          hod_name: updates.hod_id,
        })
        .eq('id', id)
      await auditService.log('DEPARTMENT_UPDATED', 'departments', id, updates)
    } catch {}
  },

  async deleteDepartment(id: string): Promise<void> {
    if (!isSupabaseConfigured()) return
    try {
      await (supabase.from('departments') as any).delete().eq('id', id)
      await auditService.log('DEPARTMENT_DELETED', 'departments', id)
    } catch {}
  },

  // 2. COURSES
  async getCourses(departmentId?: string): Promise<Course[]> {
    if (!isSupabaseConfigured()) {
      return DEFAULT_COURSES
    }

    try {
      let query = (supabase.from('courses') as any).select('*, department:departments(*)').order('name', { ascending: true })
      if (departmentId) {
        query = query.eq('department_id', departmentId)
      }
      const { data, error } = await query
      if (error || !data || data.length === 0) return DEFAULT_COURSES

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
      return DEFAULT_COURSES
    }
  },

  async createCourse(course: { name: string; code: string; department_id: string; duration?: string; description?: string }): Promise<Course> {
    const newCourse = { id: `course-${Date.now()}`, ...course, duration_years: 4, total_semesters: 8 }
    if (!isSupabaseConfigured()) {
      return newCourse
    }

    try {
      const { data } = await (supabase.from('courses') as any)
        .insert({
          name: course.name,
          code: course.code.toUpperCase(),
          department_id: course.department_id,
          duration: course.duration || '4 Years',
          description: course.description,
        })
        .select()
        .single()

      return data || newCourse
    } catch {
      return newCourse
    }
  },

  async updateCourse(id: string, updates: Partial<Course>): Promise<void> {
    if (!isSupabaseConfigured()) return
    try {
      await (supabase.from('courses') as any)
        .update({
          name: updates.name,
          code: updates.code?.toUpperCase(),
          department_id: updates.department_id,
          duration: updates.duration,
          description: updates.description,
        })
        .eq('id', id)
      await auditService.log('COURSE_UPDATED', 'courses', id, updates)
    } catch {}
  },

  async deleteCourse(id: string): Promise<void> {
    if (!isSupabaseConfigured()) return
    try {
      await (supabase.from('courses') as any).delete().eq('id', id)
      await auditService.log('COURSE_DELETED', 'courses', id)
    } catch {}
  },

  // 3. SEMESTERS
  async getSemesters(): Promise<Semester[]> {
    if (!isSupabaseConfigured()) {
      return DEFAULT_SEMESTERS
    }

    try {
      const { data, error } = await (supabase.from('semesters') as any)
        .select('*')
        .order('semester_number', { ascending: true })

      if (error || !data || data.length === 0) return DEFAULT_SEMESTERS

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
      return DEFAULT_SEMESTERS
    }
  },

  // 4. SECTIONS
  async getSections(courseId?: string, semesterId?: string): Promise<Section[]> {
    if (!isSupabaseConfigured()) {
      return DEFAULT_SECTIONS
    }

    try {
      let query = (supabase.from('sections') as any).select('*, course:courses(*), department:departments(*), semester:semesters(*)').order('name', { ascending: true })
      if (courseId) query = query.eq('course_id', courseId)
      if (semesterId) query = query.eq('semester_id', semesterId)

      const { data, error } = await query
      if (error || !data || data.length === 0) return DEFAULT_SECTIONS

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
      return DEFAULT_SECTIONS
    }
  },

  async createSection(section: { name: string; course_id: string; semester_id: string; department_id: string; academic_year: string }): Promise<Section> {
    const newSec = { id: `sec-${Date.now()}`, ...section }
    if (!isSupabaseConfigured()) {
      return newSec
    }

    try {
      const { data } = await (supabase.from('sections') as any)
        .insert({
          name: section.name,
          course_id: section.course_id,
          semester_id: section.semester_id,
          department_id: section.department_id,
          academic_year: section.academic_year,
        })
        .select()
        .single()

      return data || newSec
    } catch {
      return newSec
    }
  },

  // 5. ACADEMIC YEARS
  async getAcademicYears(): Promise<AcademicYear[]> {
    if (!isSupabaseConfigured()) return DEFAULT_ACADEMIC_YEARS

    try {
      const { data, error } = await (supabase.from('academic_years') as any)
        .select('*')
        .order('start_date', { ascending: false })

      if (error || !data || data.length === 0) return DEFAULT_ACADEMIC_YEARS
      return data || []
    } catch {
      return DEFAULT_ACADEMIC_YEARS
    }
  },

  async createAcademicYear(ay: Omit<AcademicYear, 'id' | 'created_at'>): Promise<AcademicYear> {
    const newAY: AcademicYear = { id: `ay-${Date.now()}`, ...ay, created_at: new Date().toISOString() }
    if (!isSupabaseConfigured()) {
      return newAY
    }

    try {
      const { data } = await (supabase.from('academic_years') as any)
        .insert(ay)
        .select()
        .single()

      return data || newAY
    } catch {
      return newAY
    }
  },

  async setCurrentAcademicYear(id: string): Promise<void> {
    if (!isSupabaseConfigured()) return
    try {
      await (supabase.from('academic_years') as any).update({ is_current: false }).neq('id', id)
      await (supabase.from('academic_years') as any).update({ is_current: true }).eq('id', id)
    } catch {}
  },

  // 6. SUBJECTS
  async getSubjects(departmentId?: string, semester?: number): Promise<Subject[]> {
    if (!isSupabaseConfigured()) {
      return MOCK_SUBJECTS
    }

    try {
      let query = (supabase.from('subjects') as any)
        .select('*, department:departments(*), course:courses(*)')
        .order('code', { ascending: true })

      if (departmentId) query = query.eq('department_id', departmentId)
      if (semester) query = query.eq('semester', semester)

      const { data, error } = await query
      if (error || !data || data.length === 0) return MOCK_SUBJECTS

      return data || []
    } catch {
      return MOCK_SUBJECTS
    }
  },

  async createSubject(subject: Omit<Subject, 'id'>): Promise<Subject> {
    const newSub = { id: `sub-${Date.now()}`, ...subject }
    if (!isSupabaseConfigured()) {
      return newSub
    }

    try {
      const { data } = await (supabase.from('subjects') as any)
        .insert(subject)
        .select()
        .single()

      return data || newSub
    } catch {
      return newSub
    }
  },

  async updateSubject(id: string, updates: Partial<Subject>): Promise<void> {
    if (!isSupabaseConfigured()) return
    try {
      await (supabase.from('subjects') as any).update(updates).eq('id', id)
    } catch {}
  },

  async deleteSubject(id: string): Promise<void> {
    if (!isSupabaseConfigured()) return
    try {
      await (supabase.from('subjects') as any).delete().eq('id', id)
    } catch {}
  },

  // 7. FACULTY SUBJECT ALLOCATION
  async getFacultySubjectAssignments(academicYear?: string): Promise<FacultySubjectAssignment[]> {
    if (!isSupabaseConfigured()) {
      return [
        {
          id: 'fsa-1',
          faculty_id: '00000000-0000-0000-0000-000000000201',
          subject_id: '00000000-0000-0000-0000-000000000051',
          section_id: 'sec-a',
          academic_year: '2024-2025',
          faculty: { id: 'fac-1', name: 'Prof. Firdaus', email: 'firdaus.faculty@campusai.demo', designation: 'Professor & Senior Researcher', employee_id: 'FAC-FIRD', department: 'Computer Science' } as any,
          subject: { id: 'sub-1', name: 'Distributed Systems', code: 'CS601', credits: 4, subject_type: 'theory' } as any,
          section: { id: 'sec-a', name: 'A' } as any,
        },
      ]
    }

    try {
      let query = (supabase.from('faculty_subjects') as any)
        .select(`
          *,
          faculty:faculty(*, profile:profiles(*)),
          subject:subjects(*),
          section:sections(*)
        `)

      if (academicYear) query = query.eq('academic_year', academicYear)

      const { data, error } = await query
      if (error || !data || data.length === 0) {
        return [
          {
            id: 'fsa-1',
            faculty_id: '00000000-0000-0000-0000-000000000201',
            subject_id: '00000000-0000-0000-0000-000000000051',
            section_id: 'sec-a',
            academic_year: '2024-2025',
            faculty: { id: 'fac-1', name: 'Prof. Firdaus', email: 'firdaus.faculty@campusai.demo', designation: 'Professor & Senior Researcher', employee_id: 'FAC-FIRD', department: 'Computer Science' } as any,
            subject: { id: 'sub-1', name: 'Distributed Systems', code: 'CS601', credits: 4, subject_type: 'theory' } as any,
            section: { id: 'sec-a', name: 'A' } as any,
          },
        ]
      }

      return data || []
    } catch {
      return []
    }
  },

  async assignFacultyToSubject(assignment: { faculty_id: string; subject_id: string; section_id: string; academic_year: string }): Promise<FacultySubjectAssignment> {
    const mockA = { id: `fsa-${Date.now()}`, ...assignment }
    if (!isSupabaseConfigured()) return mockA as any

    try {
      const { data } = await (supabase.from('faculty_subjects') as any)
        .insert(assignment)
        .select()
        .single()
      return data || (mockA as any)
    } catch {
      return mockA as any
    }
  },

  async removeFacultySubjectAssignment(id: string): Promise<void> {
    if (!isSupabaseConfigured()) return
    try {
      await (supabase.from('faculty_subjects') as any).delete().eq('id', id)
    } catch {}
  },

  // Aliases for component compatibility
  async getFacultyAssignments(academicYear?: string): Promise<FacultySubjectAssignment[]> {
    return this.getFacultySubjectAssignments(academicYear)
  },

  async assignFacultyToClass(
    arg1: { faculty_id: string; subject_id: string; section_id: string; academic_year?: string } | string,
    subjectId?: string,
    sectionId?: string,
    academicYear = '2024-2025'
  ): Promise<FacultySubjectAssignment> {
    if (typeof arg1 === 'object') {
      return this.assignFacultyToSubject({
        faculty_id: arg1.faculty_id,
        subject_id: arg1.subject_id,
        section_id: arg1.section_id,
        academic_year: arg1.academic_year || '2024-2025',
      })
    }
    return this.assignFacultyToSubject({
      faculty_id: arg1,
      subject_id: subjectId || '',
      section_id: sectionId || '',
      academic_year: academicYear,
    })
  },

  async removeFacultyAssignment(id: string): Promise<void> {
    return this.removeFacultySubjectAssignment(id)
  },

  async setAcademicYearCurrent(id: string): Promise<void> {
    return this.setCurrentAcademicYear(id)
  },
}
