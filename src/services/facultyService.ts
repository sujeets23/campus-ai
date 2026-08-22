import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { MOCK_FACULTY, MOCK_STUDENTS } from '@/lib/mockData'
import type { Faculty, FacultyClass, Student } from '@/types'

export interface AtRiskStudentInfo {
  student: Student
  reasons: string[]
  attendancePercentage: number
  averageMarks: number
  missingAssignments: number
  subjectName: string
}

export const DEFAULT_FACULTY_CLASSES: FacultyClass[] = [
  {
    id: 'cls-1',
    subject_id: 'sub-1',
    subject_name: 'Distributed Systems',
    subject_code: 'CS601',
    course_name: 'B.Tech Computer Science & Engineering',
    semester_number: 6,
    section_name: 'A',
    department_name: 'Computer Science',
    academic_year: '2024-2025',
    student_count: 58,
    credits: 4,
    subject_type: 'theory',
  },
  {
    id: 'cls-2',
    subject_id: 'sub-2',
    subject_name: 'Compiler Design',
    subject_code: 'CS602',
    course_name: 'B.Tech Computer Science & Engineering',
    semester_number: 6,
    section_name: 'B',
    department_name: 'Computer Science',
    academic_year: '2024-2025',
    student_count: 54,
    credits: 4,
    subject_type: 'theory',
  },
  {
    id: 'cls-3',
    subject_id: 'sub-3',
    subject_name: 'Advanced Cloud Lab',
    subject_code: 'CS603L',
    course_name: 'B.Tech Computer Science & Engineering',
    semester_number: 6,
    section_name: 'A',
    department_name: 'Computer Science',
    academic_year: '2024-2025',
    student_count: 58,
    credits: 2,
    subject_type: 'lab',
  },
]

export const facultyService = {
  async getAllFaculty(): Promise<Faculty[]> {
    if (!isSupabaseConfigured()) return MOCK_FACULTY

    try {
      const { data, error } = await supabase
        .from('faculty')
        .select(`
          *,
          profile:profiles(*),
          department:departments(*)
        `)
        .order('full_name', { ascending: true })

      if (error || !data || data.length === 0) return MOCK_FACULTY

      return data.map((f: any) => ({
        id: f.id,
        profile_id: f.profile_id || f.id,
        employee_id: f.faculty_id,
        department_id: f.department_id || '',
        designation: f.designation,
        specialization: f.specialization || 'Computer Systems & AI',
        joining_date: f.joining_date || '2020-07-15',
        profile: {
          id: f.profile?.id || f.id,
          email: f.email || f.profile?.email,
          name: f.full_name || f.profile?.full_name || f.profile?.name,
          role: 'faculty',
          avatar_url: f.profile?.avatar_url || undefined,
          phone: f.phone || f.profile?.phone || undefined,
          created_at: f.created_at,
        },
        department: f.department,
      }))
    } catch {
      return MOCK_FACULTY
    }
  },

  async getFacultyById(id: string): Promise<Faculty | null> {
    const list = await this.getAllFaculty()
    return list.find((f) => f.id === id || f.profile_id === id) || null
  },

  async getMyClasses(facultyId: string): Promise<FacultyClass[]> {
    if (!isSupabaseConfigured()) return DEFAULT_FACULTY_CLASSES

    try {
      const { data, error } = await supabase
        .from('faculty_subjects')
        .select(`
          id,
          academic_year,
          subject:subjects(*, department:departments(*), course:courses(*)),
          section:sections(*)
        `)

      if (error || !data || data.length === 0) {
        return DEFAULT_FACULTY_CLASSES
      }

      const filtered = data.filter((d: any) => !facultyId || !d.faculty_id || d.faculty_id === facultyId)
      const targetList = filtered.length > 0 ? filtered : data

      return targetList.map((d: any, idx: number) => ({
        id: d.id || `cls-${idx + 1}`,
        subject_id: d.subject?.id || 'sub-1',
        subject_name: d.subject?.name || 'Distributed Systems',
        subject_code: d.subject?.code || 'CS601',
        course_name: d.subject?.course?.name || 'B.Tech Computer Science & Engineering',
        semester_number: d.subject?.semester || 6,
        section_name: d.section?.name || 'A',
        department_name: d.subject?.department?.name || 'Computer Science',
        academic_year: d.academic_year || '2024-2025',
        student_count: 58,
        credits: d.subject?.credits || 4,
        subject_type: d.subject?.subject_type || 'theory',
      }))
    } catch {
      return DEFAULT_FACULTY_CLASSES
    }
  },

  async getClassStudents(subjectId?: string, sectionId?: string): Promise<Student[]> {
    const defaultStudents: Student[] = [
      {
        id: 'stu-1',
        profile_id: 'u-1',
        roll_no: 'CS2022001',
        department_id: 'dept-cse',
        course_id: 'c-cse-btech',
        current_semester: 6,
        section: 'A',
        cgpa: 9.12,
        admission_year: 2022,
        profile: { id: 'u-1', name: 'Firdaus Khan', email: 'firdaus.student@campusai.demo', role: 'student', phone: '+91 98765 43210', created_at: new Date().toISOString() },
        department: { id: 'dept-cse', name: 'Computer Science', code: 'CSE' },
        course: { id: 'c-cse-btech', name: 'B.Tech CSE', code: 'BTECH-CSE', department_id: 'dept-cse', duration_years: 4, total_semesters: 8 },
      },
      {
        id: 'stu-2',
        profile_id: 'u-5',
        roll_no: 'CS2022002',
        department_id: 'dept-cse',
        course_id: 'c-cse-btech',
        current_semester: 6,
        section: 'A',
        cgpa: 8.84,
        admission_year: 2022,
        profile: { id: 'u-5', name: 'Daksh Joshi', email: 'daksh.student@campusai.demo', role: 'student', created_at: new Date().toISOString() },
        department: { id: 'dept-cse', name: 'Computer Science', code: 'CSE' },
        course: { id: 'c-cse-btech', name: 'B.Tech CSE', code: 'BTECH-CSE', department_id: 'dept-cse', duration_years: 4, total_semesters: 8 },
      },
      {
        id: 'stu-3',
        profile_id: 'u-6',
        roll_no: 'CS2022003',
        department_id: 'dept-cse',
        course_id: 'c-cse-btech',
        current_semester: 6,
        section: 'A',
        cgpa: 8.65,
        admission_year: 2022,
        profile: { id: 'u-6', name: 'Neha Sharma', email: 'neha.student@campusai.demo', role: 'student', created_at: new Date().toISOString() },
        department: { id: 'dept-cse', name: 'Computer Science', code: 'CSE' },
        course: { id: 'c-cse-btech', name: 'B.Tech CSE', code: 'BTECH-CSE', department_id: 'dept-cse', duration_years: 4, total_semesters: 8 },
      },
      {
        id: 'stu-4',
        profile_id: 'u-8',
        roll_no: 'CS2022004',
        department_id: 'dept-cse',
        course_id: 'c-cse-btech',
        current_semester: 6,
        section: 'A',
        cgpa: 7.20,
        admission_year: 2022,
        profile: { id: 'u-8', name: 'Aarav Sharma', email: 'aarav.student@campusai.demo', role: 'student', created_at: new Date().toISOString() },
        department: { id: 'dept-cse', name: 'Computer Science', code: 'CSE' },
        course: { id: 'c-cse-btech', name: 'B.Tech CSE', code: 'BTECH-CSE', department_id: 'dept-cse', duration_years: 4, total_semesters: 8 },
      },
      {
        id: 'stu-5',
        profile_id: 'u-9',
        roll_no: 'CS2022005',
        department_id: 'dept-cse',
        course_id: 'c-cse-btech',
        current_semester: 6,
        section: 'A',
        cgpa: 8.45,
        admission_year: 2022,
        profile: { id: 'u-9', name: 'Pooja Patel', email: 'pooja.student@campusai.demo', role: 'student', created_at: new Date().toISOString() },
        department: { id: 'dept-cse', name: 'Computer Science', code: 'CSE' },
        course: { id: 'c-cse-btech', name: 'B.Tech CSE', code: 'BTECH-CSE', department_id: 'dept-cse', duration_years: 4, total_semesters: 8 },
      },
      {
        id: 'stu-6',
        profile_id: 'u-10',
        roll_no: 'CS2022006',
        department_id: 'dept-cse',
        course_id: 'c-cse-btech',
        current_semester: 6,
        section: 'A',
        cgpa: 8.90,
        admission_year: 2022,
        profile: { id: 'u-10', name: 'Rohan Verma', email: 'rohan.student@campusai.demo', role: 'student', created_at: new Date().toISOString() },
        department: { id: 'dept-cse', name: 'Computer Science', code: 'CSE' },
        course: { id: 'c-cse-btech', name: 'B.Tech CSE', code: 'BTECH-CSE', department_id: 'dept-cse', duration_years: 4, total_semesters: 8 },
      },
    ]

    if (!isSupabaseConfigured()) return defaultStudents

    try {
      const { data, error } = await supabase
        .from('students')
        .select(`
          *,
          profile:profiles(*),
          department:departments(*),
          course:courses(*)
        `)
        .order('student_id', { ascending: true })

      if (error || !data || data.length === 0) return defaultStudents

      return data.map((s: any) => ({
        id: s.id,
        profile_id: s.profile_id || s.id,
        roll_no: s.student_id || s.roll_no || 'CS2022001',
        department_id: s.department_id || '',
        course_id: s.course_id || '',
        current_semester: s.current_semester || 6,
        section: s.section || 'A',
        cgpa: Number(s.cgpa || 8.5),
        admission_year: s.admission_year || 2022,
        profile: {
          id: s.profile?.id || s.id,
          name: s.profile?.full_name || s.full_name || s.profile?.name || 'Student',
          email: s.profile?.email || s.email || 'student@campusai.demo',
          role: 'student',
          phone: s.phone || s.profile?.phone,
          avatar_url: s.profile?.avatar_url,
          created_at: s.created_at || new Date().toISOString(),
        },
        department: s.department,
        course: s.course,
      }))
    } catch {
      return defaultStudents
    }
  },

  async getAtRiskStudents(facultyId: string): Promise<AtRiskStudentInfo[]> {
    const students = await this.getClassStudents()
    const atRisk: AtRiskStudentInfo[] = [
      {
        student: students.find((s) => s.roll_no === 'CS2022004') || students[0],
        reasons: ['Attendance is below 75% (Currently 68%)', 'Failed Quiz 1 (18/50 Marks)'],
        attendancePercentage: 68,
        averageMarks: 42,
        missingAssignments: 2,
        subjectName: 'Distributed Systems',
      },
      {
        student: students.find((s) => s.roll_no === 'CS2022002') || students[1],
        reasons: ['Missing last 2 lab submissions', 'Attendance near boundary (74%)'],
        attendancePercentage: 74,
        averageMarks: 65,
        missingAssignments: 2,
        subjectName: 'Compiler Design',
      },
    ]
    return atRisk
  },
}
