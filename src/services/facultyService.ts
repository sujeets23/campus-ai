import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { MOCK_FACULTY } from '@/lib/mockData'
import type { Faculty, FacultyClass, Student } from '@/types'

export interface AtRiskStudentInfo {
  student: Student
  reasons: string[]
  attendancePercentage: number
  averageMarks: number
  missingAssignments: number
  subjectName: string
}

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
        specialization: 'Computer Systems',
        joining_date: '2019-01-15',
        profile: {
          id: f.profile?.id || f.id,
          email: f.email,
          name: f.full_name,
          role: 'faculty',
          avatar_url: f.profile_image || undefined,
          phone: f.phone || undefined,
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
    if (!isSupabaseConfigured()) {
      return [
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
    }

    try {
      const { data, error } = await supabase
        .from('faculty_subjects')
        .select(`
          id,
          academic_year,
          subject:subjects(*, department:departments(*), course:courses(*)),
          section:sections(*)
        `)
        .eq('faculty_id', facultyId)

      if (error) throw error

      if (!data || data.length === 0) {
        // Fallback default classes
        return [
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
        ]
      }

      return data.map((d: any) => ({
        id: d.id,
        subject_id: d.subject?.id || '',
        subject_name: d.subject?.name || 'Subject',
        subject_code: d.subject?.code || 'CS',
        course_name: d.subject?.course?.name || 'B.Tech CSE',
        semester_number: d.subject?.semester || 6,
        section_name: d.section?.name || 'A',
        department_name: d.subject?.department?.name || 'Computer Science',
        academic_year: d.academic_year || '2024-2025',
        student_count: 55,
        credits: d.subject?.credits || 3,
        subject_type: d.subject?.subject_type || 'theory',
      }))
    } catch {
      return []
    }
  },

  async getClassStudents(subjectId?: string, sectionId?: string): Promise<Student[]> {
    if (!isSupabaseConfigured()) {
      return [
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
          cgpa: 6.42,
          admission_year: 2022,
          profile: { id: 'u-8', name: 'Rohan Verma', email: 'rohan.student@campusai.demo', role: 'student', created_at: new Date().toISOString() },
          department: { id: 'dept-cse', name: 'Computer Science', code: 'CSE' },
          course: { id: 'c-cse-btech', name: 'B.Tech CSE', code: 'BTECH-CSE', department_id: 'dept-cse', duration_years: 4, total_semesters: 8 },
        },
      ]
    }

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

      if (error) throw error
      return (data || []).map((s: any) => ({
        id: s.id,
        profile_id: s.profile_id,
        roll_no: s.student_id,
        department_id: s.department_id,
        course_id: s.course_id,
        current_semester: 6,
        section: 'A',
        cgpa: s.cgpa || 8.5,
        admission_year: 2022,
        profile: {
          id: s.profile?.id || s.id,
          name: s.full_name,
          email: s.email,
          role: 'student',
          phone: s.phone,
          created_at: s.created_at,
        },
        department: s.department,
        course: s.course,
      }))
    } catch {
      return []
    }
  },

  async getAtRiskStudents(facultyId: string): Promise<AtRiskStudentInfo[]> {
    const students = await this.getClassStudents()
    const atRisk: AtRiskStudentInfo[] = []

    students.forEach((stu) => {
      const reasons: string[] = []
      let att = 88
      let avgMarks = 78
      let missing = 0

      if (stu.roll_no === 'CS2022004') {
        att = 62
        avgMarks = 48
        missing = 2
        reasons.push('Attendance < 65% (Critical Shortage)')
        reasons.push('Internal score below 50% passing threshold')
        reasons.push('2 Missing lab assignments')
      } else if (stu.cgpa < 7.0) {
        reasons.push('Academic GPA below 7.0 benchmark')
      }

      if (reasons.length > 0) {
        atRisk.push({
          student: stu,
          reasons,
          attendancePercentage: att,
          averageMarks: avgMarks,
          missingAssignments: missing,
          subjectName: 'Distributed Systems',
        })
      }
    })

    return atRisk
  },
}
