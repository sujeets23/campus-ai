import type {
  Profile,
  Department,
  Course,
  Subject,
  Student,
  Faculty,
  Admin,
  PlacementOfficer,
  TimetableEntry,
  AttendanceRecord,
  Assignment,
  AssignmentSubmission,
  Result,
  Announcement,
  Event,
  Workshop,
  Activity,
  Conversation,
  Message,
  Company,
  Placement,
  PlacementApplication,
  Notification,
} from '@/types'

// ============================================================
// Demo Profiles
// ============================================================

export const MOCK_PROFILES: Profile[] = [
  // Admin — Sujeet
  {
    id: 'profile-admin-sujeet',
    email: 'sujeet@campusai.demo',
    name: 'Sujeet (Admin)',
    role: 'admin',
    avatar_url: undefined,
    phone: '+91 99000 11001',
    created_at: '2022-01-01T00:00:00Z',
  },
  {
    id: 'profile-admin-1',
    email: 'admin@campusai.demo',
    name: 'Sujeet (Principal Admin)',
    role: 'admin',
    avatar_url: undefined,
    phone: '+91 76543 21098',
    created_at: '2018-01-10T00:00:00Z',
  },

  // Faculty — Firdaus & Neha
  {
    id: 'profile-faculty-firdaus',
    email: 'firdaus.faculty@campusai.demo',
    name: 'Prof. Firdaus',
    role: 'faculty',
    avatar_url: undefined,
    phone: '+91 99000 11002',
    created_at: '2020-07-15T00:00:00Z',
  },
  {
    id: 'profile-faculty-neha',
    email: 'neha.faculty@campusai.demo',
    name: 'Dr. Neha',
    role: 'faculty',
    avatar_url: undefined,
    phone: '+91 99000 11003',
    created_at: '2020-07-15T00:00:00Z',
  },
  {
    id: 'profile-faculty-1',
    email: 'faculty@campusai.demo',
    name: 'Dr. Priya Nair',
    role: 'faculty',
    avatar_url: undefined,
    phone: '+91 87654 32109',
    created_at: '2020-07-15T00:00:00Z',
  },

  // Placement Officers — Arsh & Dhiraj
  {
    id: 'profile-placement-arsh',
    email: 'arsh.placement@campusai.demo',
    name: 'Arsh (Placement Head)',
    role: 'placement_officer',
    avatar_url: undefined,
    phone: '+91 99000 11004',
    created_at: '2019-06-01T00:00:00Z',
  },
  {
    id: 'profile-placement-dhiraj',
    email: 'dhiraj.placement@campusai.demo',
    name: 'Dhiraj (Corporate Relations)',
    role: 'placement_officer',
    avatar_url: undefined,
    phone: '+91 99000 11005',
    created_at: '2019-06-01T00:00:00Z',
  },
  {
    id: 'profile-placement-1',
    email: 'placement@campusai.demo',
    name: 'Ms. Sneha Patel',
    role: 'placement_officer',
    avatar_url: undefined,
    phone: '+91 65432 10987',
    created_at: '2019-06-01T00:00:00Z',
  },

  // Students — Arsh, Dheeraj, Firdaus, Neha, Prathamesh, Shreya, Srushti, Daksh
  {
    id: 'profile-student-arsh',
    email: 'arsh.student@campusai.demo',
    name: 'Arsh',
    role: 'student',
    avatar_url: undefined,
    phone: '+91 98000 00001',
    created_at: '2023-08-01T00:00:00Z',
  },
  {
    id: 'profile-student-dheeraj',
    email: 'dheeraj.student@campusai.demo',
    name: 'Dheeraj',
    role: 'student',
    avatar_url: undefined,
    phone: '+91 98000 00002',
    created_at: '2023-08-01T00:00:00Z',
  },
  {
    id: 'profile-student-firdaus',
    email: 'firdaus.student@campusai.demo',
    name: 'Firdaus',
    role: 'student',
    avatar_url: undefined,
    phone: '+91 98000 00003',
    created_at: '2023-08-01T00:00:00Z',
  },
  {
    id: 'profile-student-neha',
    email: 'neha.student@campusai.demo',
    name: 'Neha',
    role: 'student',
    avatar_url: undefined,
    phone: '+91 98000 00004',
    created_at: '2023-08-01T00:00:00Z',
  },
  {
    id: 'profile-student-prathamesh',
    email: 'prathamesh.student@campusai.demo',
    name: 'Prathamesh',
    role: 'student',
    avatar_url: undefined,
    phone: '+91 98000 00005',
    created_at: '2023-08-01T00:00:00Z',
  },
  {
    id: 'profile-student-shreya',
    email: 'shreya.student@campusai.demo',
    name: 'Shreya',
    role: 'student',
    avatar_url: undefined,
    phone: '+91 98000 00006',
    created_at: '2023-08-01T00:00:00Z',
  },
  {
    id: 'profile-student-srushti',
    email: 'srushti.student@campusai.demo',
    name: 'Srushti',
    role: 'student',
    avatar_url: undefined,
    phone: '+91 98000 00007',
    created_at: '2023-08-01T00:00:00Z',
  },
  {
    id: 'profile-student-daksh',
    email: 'daksh.student@campusai.demo',
    name: 'Daksh',
    role: 'student',
    avatar_url: undefined,
    phone: '+91 98000 00008',
    created_at: '2023-08-01T00:00:00Z',
  },
  {
    id: 'profile-student-1',
    email: 'student@campusai.demo',
    name: 'Arjun Sharma',
    role: 'student',
    avatar_url: undefined,
    phone: '+91 98765 43210',
    created_at: '2023-08-01T00:00:00Z',
  },
]

// ============================================================
// Departments
// ============================================================

export const MOCK_DEPARTMENTS: Department[] = [
  { id: 'dept-cs', name: 'Computer Science & Engineering', code: 'CSE', description: 'Computing and software engineering' },
  { id: 'dept-ece', name: 'Electronics & Communication', code: 'ECE', description: 'Electronics and communication systems' },
  { id: 'dept-me', name: 'Mechanical Engineering', code: 'ME', description: 'Mechanical systems and design' },
  { id: 'dept-ce', name: 'Civil Engineering', code: 'CE', description: 'Infrastructure and construction' },
  { id: 'dept-mba', name: 'Management Studies', code: 'MBA', description: 'Business administration' },
]

// ============================================================
// Courses
// ============================================================

export const MOCK_COURSES: Course[] = [
  { id: 'course-btech-cs', name: 'B.Tech Computer Science', code: 'BTCS', department_id: 'dept-cs', duration_years: 4, total_semesters: 8 },
  { id: 'course-btech-ece', name: 'B.Tech Electronics', code: 'BTECE', department_id: 'dept-ece', duration_years: 4, total_semesters: 8 },
  { id: 'course-btech-me', name: 'B.Tech Mechanical', code: 'BTME', department_id: 'dept-me', duration_years: 4, total_semesters: 8 },
  { id: 'course-btech-ce', name: 'B.Tech Civil', code: 'BTCE', department_id: 'dept-ce', duration_years: 4, total_semesters: 8 },
  { id: 'course-mba', name: 'MBA', code: 'MBA', department_id: 'dept-mba', duration_years: 2, total_semesters: 4 },
]

// ============================================================
// Subjects (Semester 6, CSE)
// ============================================================

export const MOCK_SUBJECTS: Subject[] = [
  { id: 'sub-dbms', name: 'Database Management Systems', code: 'CS601', department_id: 'dept-cs', course_id: 'course-btech-cs', semester: 6, credits: 4, subject_type: 'theory' },
  { id: 'sub-cn', name: 'Computer Networks', code: 'CS602', department_id: 'dept-cs', course_id: 'course-btech-cs', semester: 6, credits: 4, subject_type: 'theory' },
  { id: 'sub-ml', name: 'Machine Learning', code: 'CS603', department_id: 'dept-cs', course_id: 'course-btech-cs', semester: 6, credits: 3, subject_type: 'theory' },
  { id: 'sub-se', name: 'Software Engineering', code: 'CS604', department_id: 'dept-cs', course_id: 'course-btech-cs', semester: 6, credits: 3, subject_type: 'theory' },
  { id: 'sub-dbms-lab', name: 'DBMS Lab', code: 'CS605', department_id: 'dept-cs', course_id: 'course-btech-cs', semester: 6, credits: 2, subject_type: 'lab' },
  { id: 'sub-ml-lab', name: 'ML Lab', code: 'CS606', department_id: 'dept-cs', course_id: 'course-btech-cs', semester: 6, credits: 2, subject_type: 'lab' },
  // Sem 5 subjects for history
  { id: 'sub-os', name: 'Operating Systems', code: 'CS501', department_id: 'dept-cs', course_id: 'course-btech-cs', semester: 5, credits: 4, subject_type: 'theory' },
  { id: 'sub-algo', name: 'Design & Analysis of Algorithms', code: 'CS502', department_id: 'dept-cs', course_id: 'course-btech-cs', semester: 5, credits: 4, subject_type: 'theory' },
  { id: 'sub-toc', name: 'Theory of Computation', code: 'CS503', department_id: 'dept-cs', course_id: 'course-btech-cs', semester: 5, credits: 3, subject_type: 'theory' },
  { id: 'sub-coa', name: 'Computer Organization & Architecture', code: 'CS504', department_id: 'dept-cs', course_id: 'course-btech-cs', semester: 5, credits: 4, subject_type: 'theory' },
]

// ============================================================
// Students
// ============================================================

export const MOCK_STUDENTS: Student[] = [
  {
    id: 'student-arsh',
    profile_id: 'profile-student-arsh',
    roll_no: 'CS21B001',
    department_id: 'dept-cs',
    course_id: 'course-btech-cs',
    current_semester: 6,
    section: 'A',
    cgpa: 8.9,
    admission_year: 2021,
    profile: MOCK_PROFILES.find(p => p.id === 'profile-student-arsh')!,
    department: MOCK_DEPARTMENTS[0],
    course: MOCK_COURSES[0],
  },
  {
    id: 'student-dheeraj',
    profile_id: 'profile-student-dheeraj',
    roll_no: 'CS21B002',
    department_id: 'dept-cs',
    course_id: 'course-btech-cs',
    current_semester: 6,
    section: 'A',
    cgpa: 8.7,
    admission_year: 2021,
    profile: MOCK_PROFILES.find(p => p.id === 'profile-student-dheeraj')!,
    department: MOCK_DEPARTMENTS[0],
    course: MOCK_COURSES[0],
  },
  {
    id: 'student-firdaus',
    profile_id: 'profile-student-firdaus',
    roll_no: 'CS21B003',
    department_id: 'dept-cs',
    course_id: 'course-btech-cs',
    current_semester: 6,
    section: 'A',
    cgpa: 9.1,
    admission_year: 2021,
    profile: MOCK_PROFILES.find(p => p.id === 'profile-student-firdaus')!,
    department: MOCK_DEPARTMENTS[0],
    course: MOCK_COURSES[0],
  },
  {
    id: 'student-neha',
    profile_id: 'profile-student-neha',
    roll_no: 'CS21B004',
    department_id: 'dept-cs',
    course_id: 'course-btech-cs',
    current_semester: 6,
    section: 'A',
    cgpa: 9.0,
    admission_year: 2021,
    profile: MOCK_PROFILES.find(p => p.id === 'profile-student-neha')!,
    department: MOCK_DEPARTMENTS[0],
    course: MOCK_COURSES[0],
  },
  {
    id: 'student-prathamesh',
    profile_id: 'profile-student-prathamesh',
    roll_no: 'CS21B005',
    department_id: 'dept-cs',
    course_id: 'course-btech-cs',
    current_semester: 6,
    section: 'A',
    cgpa: 8.8,
    admission_year: 2021,
    profile: MOCK_PROFILES.find(p => p.id === 'profile-student-prathamesh')!,
    department: MOCK_DEPARTMENTS[0],
    course: MOCK_COURSES[0],
  },
  {
    id: 'student-shreya',
    profile_id: 'profile-student-shreya',
    roll_no: 'CS21B006',
    department_id: 'dept-cs',
    course_id: 'course-btech-cs',
    current_semester: 6,
    section: 'A',
    cgpa: 9.2,
    admission_year: 2021,
    profile: MOCK_PROFILES.find(p => p.id === 'profile-student-shreya')!,
    department: MOCK_DEPARTMENTS[0],
    course: MOCK_COURSES[0],
  },
  {
    id: 'student-srushti',
    profile_id: 'profile-student-srushti',
    roll_no: 'CS21B007',
    department_id: 'dept-cs',
    course_id: 'course-btech-cs',
    current_semester: 6,
    section: 'A',
    cgpa: 9.3,
    admission_year: 2021,
    profile: MOCK_PROFILES.find(p => p.id === 'profile-student-srushti')!,
    department: MOCK_DEPARTMENTS[0],
    course: MOCK_COURSES[0],
  },
  {
    id: 'student-daksh',
    profile_id: 'profile-student-daksh',
    roll_no: 'CS21B008',
    department_id: 'dept-cs',
    course_id: 'course-btech-cs',
    current_semester: 6,
    section: 'A',
    cgpa: 8.9,
    admission_year: 2021,
    profile: MOCK_PROFILES.find(p => p.id === 'profile-student-daksh')!,
    department: MOCK_DEPARTMENTS[0],
    course: MOCK_COURSES[0],
  },
  {
    id: 'student-1',
    profile_id: 'profile-student-1',
    roll_no: 'CS21B009',
    department_id: 'dept-cs',
    course_id: 'course-btech-cs',
    current_semester: 6,
    section: 'A',
    cgpa: 8.4,
    admission_year: 2021,
    profile: MOCK_PROFILES.find(p => p.id === 'profile-student-1')!,
    department: MOCK_DEPARTMENTS[0],
    course: MOCK_COURSES[0],
  },
]

// ============================================================
// Faculty
// ============================================================

export const MOCK_FACULTY: Faculty[] = [
  {
    id: 'faculty-firdaus',
    profile_id: 'profile-faculty-firdaus',
    employee_id: 'FAC-FIRD',
    department_id: 'dept-cs',
    designation: 'Professor & Senior Researcher',
    specialization: 'Artificial Intelligence & Cloud Architecture',
    joining_date: '2020-07-15',
    profile: MOCK_PROFILES.find(p => p.id === 'profile-faculty-firdaus')!,
    department: MOCK_DEPARTMENTS[0],
  },
  {
    id: 'faculty-neha',
    profile_id: 'profile-faculty-neha',
    employee_id: 'FAC-NEHA',
    department_id: 'dept-cs',
    designation: 'Associate Professor',
    specialization: 'Database Systems & Algorithms',
    joining_date: '2020-07-15',
    profile: MOCK_PROFILES.find(p => p.id === 'profile-faculty-neha')!,
    department: MOCK_DEPARTMENTS[0],
  },
  {
    id: 'faculty-1',
    profile_id: 'profile-faculty-1',
    employee_id: 'FAC001',
    department_id: 'dept-cs',
    designation: 'Associate Professor',
    specialization: 'Database Systems, Cloud Computing',
    joining_date: '2020-07-15',
    profile: MOCK_PROFILES.find(p => p.id === 'profile-faculty-1')!,
    department: MOCK_DEPARTMENTS[0],
  },
]

export const MOCK_ADMINS: Admin[] = [
  {
    id: 'admin-sujeet',
    profile_id: 'profile-admin-sujeet',
    employee_id: 'ADM-SUJEET',
    profile: MOCK_PROFILES.find(p => p.id === 'profile-admin-sujeet')!,
  },
  {
    id: 'admin-1',
    profile_id: 'profile-admin-1',
    employee_id: 'ADM001',
    profile: MOCK_PROFILES.find(p => p.id === 'profile-admin-1')!,
  },
]

export const MOCK_PLACEMENT_OFFICERS: PlacementOfficer[] = [
  {
    id: 'placement-officer-arsh',
    profile_id: 'profile-placement-arsh',
    employee_id: 'PLO-ARSH',
    profile: MOCK_PROFILES.find(p => p.id === 'profile-placement-arsh')!,
  },
  {
    id: 'placement-officer-dhiraj',
    profile_id: 'profile-placement-dhiraj',
    employee_id: 'PLO-DHIRAJ',
    profile: MOCK_PROFILES.find(p => p.id === 'profile-placement-dhiraj')!,
  },
  {
    id: 'placement-officer-1',
    profile_id: 'profile-placement-1',
    employee_id: 'PLO001',
    profile: MOCK_PROFILES.find(p => p.id === 'profile-placement-1')!,
  },
]

// ============================================================
// Timetable (Section A, Semester 6)
// ============================================================

export const MOCK_TIMETABLE: TimetableEntry[] = [
  // Monday
  { id: 'tt-1', subject_id: 'sub-dbms', faculty_id: 'faculty-1', section: 'A', day_of_week: 1, start_time: '09:00', end_time: '10:00', room: 'LH-201', subject: MOCK_SUBJECTS[0], faculty: MOCK_FACULTY[0] },
  { id: 'tt-2', subject_id: 'sub-cn', faculty_id: 'faculty-3', section: 'A', day_of_week: 1, start_time: '10:00', end_time: '11:00', room: 'LH-201', subject: MOCK_SUBJECTS[1], faculty: MOCK_FACULTY[2] },
  { id: 'tt-3', subject_id: 'sub-ml', faculty_id: 'faculty-2', section: 'A', day_of_week: 1, start_time: '11:15', end_time: '12:15', room: 'LH-301', subject: MOCK_SUBJECTS[2], faculty: MOCK_FACULTY[1] },
  { id: 'tt-4', subject_id: 'sub-se', faculty_id: 'faculty-1', section: 'A', day_of_week: 1, start_time: '14:00', end_time: '15:00', room: 'LH-201', subject: MOCK_SUBJECTS[3], faculty: MOCK_FACULTY[0] },
  // Tuesday
  { id: 'tt-5', subject_id: 'sub-dbms-lab', faculty_id: 'faculty-1', section: 'A', day_of_week: 2, start_time: '09:00', end_time: '11:00', room: 'Lab-1', subject: MOCK_SUBJECTS[4], faculty: MOCK_FACULTY[0] },
  { id: 'tt-6', subject_id: 'sub-cn', faculty_id: 'faculty-3', section: 'A', day_of_week: 2, start_time: '11:15', end_time: '12:15', room: 'LH-201', subject: MOCK_SUBJECTS[1], faculty: MOCK_FACULTY[2] },
  { id: 'tt-7', subject_id: 'sub-ml', faculty_id: 'faculty-2', section: 'A', day_of_week: 2, start_time: '14:00', end_time: '15:00', room: 'LH-301', subject: MOCK_SUBJECTS[2], faculty: MOCK_FACULTY[1] },
  // Wednesday
  { id: 'tt-8', subject_id: 'sub-dbms', faculty_id: 'faculty-1', section: 'A', day_of_week: 3, start_time: '09:00', end_time: '10:00', room: 'LH-201', subject: MOCK_SUBJECTS[0], faculty: MOCK_FACULTY[0] },
  { id: 'tt-9', subject_id: 'sub-se', faculty_id: 'faculty-1', section: 'A', day_of_week: 3, start_time: '10:00', end_time: '11:00', room: 'LH-201', subject: MOCK_SUBJECTS[3], faculty: MOCK_FACULTY[0] },
  { id: 'tt-10', subject_id: 'sub-ml-lab', faculty_id: 'faculty-2', section: 'A', day_of_week: 3, start_time: '11:15', end_time: '13:15', room: 'Lab-2', subject: MOCK_SUBJECTS[5], faculty: MOCK_FACULTY[1] },
  // Thursday
  { id: 'tt-11', subject_id: 'sub-cn', faculty_id: 'faculty-3', section: 'A', day_of_week: 4, start_time: '09:00', end_time: '10:00', room: 'LH-201', subject: MOCK_SUBJECTS[1], faculty: MOCK_FACULTY[2] },
  { id: 'tt-12', subject_id: 'sub-ml', faculty_id: 'faculty-2', section: 'A', day_of_week: 4, start_time: '10:00', end_time: '11:00', room: 'LH-301', subject: MOCK_SUBJECTS[2], faculty: MOCK_FACULTY[1] },
  { id: 'tt-13', subject_id: 'sub-dbms', faculty_id: 'faculty-1', section: 'A', day_of_week: 4, start_time: '11:15', end_time: '12:15', room: 'LH-201', subject: MOCK_SUBJECTS[0], faculty: MOCK_FACULTY[0] },
  // Friday
  { id: 'tt-14', subject_id: 'sub-se', faculty_id: 'faculty-1', section: 'A', day_of_week: 5, start_time: '09:00', end_time: '10:00', room: 'LH-201', subject: MOCK_SUBJECTS[3], faculty: MOCK_FACULTY[0] },
  { id: 'tt-15', subject_id: 'sub-cn', faculty_id: 'faculty-3', section: 'A', day_of_week: 5, start_time: '10:00', end_time: '11:00', room: 'LH-201', subject: MOCK_SUBJECTS[1], faculty: MOCK_FACULTY[2] },
  { id: 'tt-16', subject_id: 'sub-dbms-lab', faculty_id: 'faculty-1', section: 'A', day_of_week: 5, start_time: '14:00', end_time: '16:00', room: 'Lab-1', subject: MOCK_SUBJECTS[4], faculty: MOCK_FACULTY[0] },
]

// ============================================================
// Attendance Records (for student-1, sem 6)
// ============================================================

function generateAttendance(
  studentId: string,
  subjectId: string,
  total: number,
  attended: number,
  facultyId: string
): AttendanceRecord[] {
  const records: AttendanceRecord[] = []
  const startDate = new Date('2024-01-15')
  let presentCount = 0

  for (let i = 0; i < total; i++) {
    const date = new Date(startDate)
    date.setDate(date.getDate() + Math.floor(i * 2.5))
    const isPresent = presentCount < attended && (total - i) <= (attended - presentCount) ? true : Math.random() > 0.2
    if (isPresent) presentCount++

    records.push({
      id: `att-${studentId}-${subjectId}-${i}`,
      student_id: studentId,
      subject_id: subjectId,
      date: date.toISOString().split('T')[0],
      status: isPresent ? 'present' : 'absent',
      marked_by: facultyId,
    })
  }
  return records
}

export const MOCK_ATTENDANCE: AttendanceRecord[] = [
  ...generateAttendance('student-1', 'sub-dbms', 32, 28, 'faculty-1'),   // 87.5%
  ...generateAttendance('student-1', 'sub-cn', 30, 22, 'faculty-3'),      // 73.3% - warning
  ...generateAttendance('student-1', 'sub-ml', 28, 24, 'faculty-2'),      // 85.7%
  ...generateAttendance('student-1', 'sub-se', 26, 18, 'faculty-1'),      // 69.2% - warning
  ...generateAttendance('student-1', 'sub-dbms-lab', 16, 15, 'faculty-1'), // 93.8%
  ...generateAttendance('student-1', 'sub-ml-lab', 14, 9, 'faculty-2'),   // 64.3% - critical
]

// ============================================================
// Assignments
// ============================================================

export const MOCK_ASSIGNMENTS: Assignment[] = [
  {
    id: 'assign-1',
    title: 'ER Diagram for Library Management System',
    description: 'Design a complete ER diagram for a library management system including entities, attributes, relationships, and cardinality constraints. Submit as PDF.',
    subject_id: 'sub-dbms',
    faculty_id: 'faculty-1',
    section: 'A',
    due_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
    max_marks: 20,
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    subject: MOCK_SUBJECTS[0],
    faculty: MOCK_FACULTY[0],
  },
  {
    id: 'assign-2',
    title: 'TCP/IP Protocol Analysis using Wireshark',
    description: 'Capture and analyze TCP/IP packets using Wireshark. Document at least 5 different protocol exchanges with screenshots and explanations.',
    subject_id: 'sub-cn',
    faculty_id: 'faculty-3',
    section: 'A',
    due_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    max_marks: 25,
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    subject: MOCK_SUBJECTS[1],
    faculty: MOCK_FACULTY[2],
  },
  {
    id: 'assign-3',
    title: 'Linear Regression Implementation',
    description: 'Implement linear regression from scratch using Python NumPy. Apply it to the Boston Housing dataset and report RMSE and R² scores.',
    subject_id: 'sub-ml',
    faculty_id: 'faculty-2',
    section: 'A',
    due_date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // Overdue
    max_marks: 30,
    created_at: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    subject: MOCK_SUBJECTS[2],
    faculty: MOCK_FACULTY[1],
  },
  {
    id: 'assign-4',
    title: 'Software Requirements Specification',
    description: 'Write a complete SRS document for an e-commerce application following IEEE 830 standard.',
    subject_id: 'sub-se',
    faculty_id: 'faculty-1',
    section: 'A',
    due_date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    max_marks: 20,
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    subject: MOCK_SUBJECTS[3],
    faculty: MOCK_FACULTY[0],
  },
]

export const MOCK_SUBMISSIONS: AssignmentSubmission[] = [
  {
    id: 'sub-1',
    assignment_id: 'assign-3',
    student_id: 'student-1',
    submitted_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    file_url: '/uploads/ml_regression.zip',
    marks: 26,
    feedback: 'Good implementation! Consider adding cross-validation for better evaluation.',
    status: 'graded',
    assignment: MOCK_ASSIGNMENTS[2],
  },
]

// ============================================================
// Results
// ============================================================

export const MOCK_RESULTS: Result[] = [
  // Semester 5 results
  { id: 'res-1', student_id: 'student-1', subject_id: 'sub-os', semester: 5, internal_marks: 38, external_marks: 62, total: 100, max_total: 100, grade: 'A', grade_point: 9, subject: MOCK_SUBJECTS[6] },
  { id: 'res-2', student_id: 'student-1', subject_id: 'sub-algo', semester: 5, internal_marks: 35, external_marks: 56, total: 91, max_total: 100, grade: 'A', grade_point: 9, subject: MOCK_SUBJECTS[7] },
  { id: 'res-3', student_id: 'student-1', subject_id: 'sub-toc', semester: 5, internal_marks: 30, external_marks: 48, total: 78, max_total: 100, grade: 'B+', grade_point: 8, subject: MOCK_SUBJECTS[8] },
  { id: 'res-4', student_id: 'student-1', subject_id: 'sub-coa', semester: 5, internal_marks: 33, external_marks: 52, total: 85, max_total: 100, grade: 'A', grade_point: 9, subject: MOCK_SUBJECTS[9] },
]

// ============================================================
// Announcements
// ============================================================

export const MOCK_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-1',
    title: 'Mid-Semester Examination Schedule Released',
    content: 'The mid-semester examinations for all 6th semester CSE students will commence from **September 15th, 2024**. The detailed timetable has been uploaded on the college portal. Students are advised to download and save their admit cards by September 10th. No late entries will be permitted.\n\nKey dates:\n- Admit card download: September 10–14\n- Examination period: September 15–25\n- Results declaration: October 5th',
    category: 'examination',
    priority: 'high',
    department_id: 'dept-cs',
    author_id: 'profile-admin-1',
    published_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
    author: MOCK_PROFILES[2],
    is_read: false,
  },
  {
    id: 'ann-2',
    title: 'Campus Placement Drive — Infosys & TCS',
    content: 'Infosys and TCS will be conducting their campus placement drives on **August 28th and 29th** respectively. All eligible 6th and 8th semester students are requested to register through the Placement Cell portal by August 22nd.\n\nEligibility:\n- Minimum CGPA: 7.0\n- No active backlogs\n- All departments eligible',
    category: 'placement',
    priority: 'urgent',
    author_id: 'profile-placement-1',
    published_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    expires_at: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    author: MOCK_PROFILES[3],
    is_read: false,
  },
  {
    id: 'ann-3',
    title: 'National Symposium on AI & ML — Call for Papers',
    content: 'The Department of Computer Science invites research papers for the National Symposium on Artificial Intelligence and Machine Learning (NSAIM 2024).\n\n**Submission Deadline**: September 1st, 2024\n**Event Date**: October 12–13, 2024\n\nTopics include: Deep Learning, NLP, Computer Vision, Generative AI, MLOps.',
    category: 'academic',
    priority: 'medium',
    department_id: 'dept-cs',
    author_id: 'profile-faculty-2',
    published_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    expires_at: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(),
    author: MOCK_PROFILES[4],
    is_read: true,
  },
  {
    id: 'ann-4',
    title: 'Library Card Renewal — Deadline August 25th',
    content: 'All students must renew their library cards before August 25th to continue borrowing books. Renewal can be done at the library desk with your student ID card. Students with pending fines must clear them before renewal.',
    category: 'general',
    priority: 'low',
    author_id: 'profile-admin-1',
    published_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    expires_at: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    author: MOCK_PROFILES[2],
    is_read: true,
  },
  {
    id: 'ann-5',
    title: '⚠️ Emergency: Water Supply Disruption on August 21st',
    content: 'Due to scheduled maintenance work by the municipal corporation, there will be NO water supply in the campus on August 21st, 2024 (Wednesday) from 8 AM to 6 PM. Please make necessary arrangements. Water tankers will be arranged at Hostel Blocks A and B.',
    category: 'emergency',
    priority: 'urgent',
    author_id: 'profile-admin-1',
    published_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    author: MOCK_PROFILES[2],
    is_read: false,
  },
]

// ============================================================
// Events
// ============================================================

export const MOCK_EVENTS: Event[] = [
  {
    id: 'event-1',
    title: 'TechFest 2024 — Annual Technical Symposium',
    description: 'The grandest technical event of the year featuring hackathons, coding contests, robotics competitions, tech talks by industry leaders, and startup pitches. Register your team now!',
    event_date: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    event_time: '09:00',
    venue: 'Main Auditorium & Campus Grounds',
    organizer: 'Department of Computer Science',
    category: 'Technical',
    registration_deadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    capacity: 500,
    created_at: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    is_registered: false,
    registrations_count: 287,
  },
  {
    id: 'event-2',
    title: 'Cultural Night 2024',
    description: 'An evening of music, dance, drama, and fashion show. Showcase your talent and enjoy performances by fellow students and invited professional artists.',
    event_date: new Date(Date.now() + 22 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    event_time: '18:00',
    venue: 'Open Air Theatre',
    organizer: 'Cultural Committee',
    category: 'Cultural',
    registration_deadline: new Date(Date.now() + 18 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    capacity: 800,
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    is_registered: true,
    registrations_count: 412,
  },
  {
    id: 'event-3',
    title: 'Alumni Interaction & Career Guidance',
    description: 'Connect with successful alumni from top companies and institutions. Get career advice, mock interviews, and networking opportunities.',
    event_date: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    event_time: '10:00',
    venue: 'Seminar Hall, Block B',
    organizer: 'Placement Cell & Alumni Association',
    category: 'Career',
    registration_deadline: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    capacity: 200,
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    is_registered: false,
    registrations_count: 156,
  },
]

// ============================================================
// Workshops
// ============================================================

export const MOCK_WORKSHOPS: Workshop[] = [
  {
    id: 'ws-1',
    title: 'Full Stack Development with React & Node.js',
    speaker: 'Mr. Vikram Singh',
    speaker_bio: 'Senior Software Engineer at Google with 8+ years of experience in web development',
    topic: 'React, Node.js, REST APIs, Deployment',
    workshop_date: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    workshop_time: '10:00',
    duration_hours: 6,
    venue: 'Computer Lab 3, Block A',
    total_seats: 40,
    registered_seats: 32,
    registration_deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    description: 'A hands-on workshop covering modern full-stack development. You will build a complete CRUD application from scratch.',
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    is_registered: true,
  },
  {
    id: 'ws-2',
    title: 'Introduction to Cloud Computing — AWS',
    speaker: 'Ms. Ananya Roy',
    speaker_bio: 'AWS Certified Solutions Architect, 6 years at Amazon Web Services',
    topic: 'AWS EC2, S3, Lambda, RDS, Architecture Patterns',
    workshop_date: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    workshop_time: '09:30',
    duration_hours: 4,
    venue: 'Seminar Hall, Block C',
    total_seats: 60,
    registered_seats: 45,
    registration_deadline: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    description: 'Learn the fundamentals of AWS cloud computing. Get hands-on experience with core AWS services.',
    created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    is_registered: false,
  },
  {
    id: 'ws-3',
    title: 'Data Science with Python',
    speaker: 'Dr. Kavitha Menon',
    speaker_bio: 'Data Science Lead at Flipkart, PhD in Statistics from IIT Bombay',
    topic: 'Pandas, NumPy, Matplotlib, Scikit-learn, EDA',
    workshop_date: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    workshop_time: '10:00',
    duration_hours: 8,
    venue: 'Computer Lab 1 & 2, Block A',
    total_seats: 80,
    registered_seats: 23,
    registration_deadline: new Date(Date.now() + 17 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    description: 'A comprehensive full-day workshop on data science. From data loading and cleaning to model building and visualization.',
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    is_registered: false,
  },
]

// ============================================================
// Activities
// ============================================================

export const MOCK_ACTIVITIES: Activity[] = [
  {
    id: 'act-1',
    student_id: 'student-1',
    title: 'Smart India Hackathon 2024 — Finalist',
    category: 'hackathon',
    description: 'Reached national finals with a smart agricultural monitoring system using IoT and ML',
    date: '2024-03-15',
    organizer: 'Ministry of Education, Govt. of India',
    created_at: '2024-03-20T00:00:00Z',
  },
  {
    id: 'act-2',
    student_id: 'student-1',
    title: 'AWS Cloud Practitioner Certification',
    category: 'certification',
    description: 'Certified AWS Cloud Practitioner — CLF-C02',
    date: '2024-05-10',
    organizer: 'Amazon Web Services',
    created_at: '2024-05-12T00:00:00Z',
  },
  {
    id: 'act-3',
    student_id: 'student-1',
    title: 'Code for Good — IBM Hackathon',
    category: 'hackathon',
    description: 'Built a solution for accessible education for specially-abled children',
    date: '2024-06-22',
    organizer: 'IBM',
    created_at: '2024-06-25T00:00:00Z',
  },
  {
    id: 'act-4',
    student_id: 'student-1',
    title: 'Inter-College Badminton Tournament — Runner Up',
    category: 'sports',
    description: 'Runner-up in the inter-college badminton doubles tournament',
    date: '2024-02-18',
    organizer: 'BVRIT Sports Committee',
    created_at: '2024-02-20T00:00:00Z',
  },
]

// ============================================================
// Messages
// ============================================================

const now = new Date()
const msg = (minutesAgo: number) => new Date(now.getTime() - minutesAgo * 60000).toISOString()

export const MOCK_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-1',
    type: 'direct',
    participants: [
      { user_id: 'profile-student-1', conversation_id: 'conv-1', profile: MOCK_PROFILES[0], joined_at: '2024-01-01T00:00:00Z' },
      { user_id: 'profile-faculty-1', conversation_id: 'conv-1', profile: MOCK_PROFILES[1], joined_at: '2024-01-01T00:00:00Z' },
    ],
    last_message: {
      id: 'msg-3',
      conversation_id: 'conv-1',
      sender_id: 'profile-faculty-1',
      content: 'Sure, I am available during office hours from 2-4 PM. You can also share your ER diagram draft beforehand.',
      created_at: msg(45),
      sender: MOCK_PROFILES[1],
    },
    unread_count: 1,
    created_at: msg(120),
  },
  {
    id: 'conv-2',
    type: 'direct',
    participants: [
      { user_id: 'profile-student-1', conversation_id: 'conv-2', profile: MOCK_PROFILES[0], joined_at: '2024-01-01T00:00:00Z' },
      { user_id: 'profile-faculty-2', conversation_id: 'conv-2', profile: MOCK_PROFILES[4], joined_at: '2024-01-01T00:00:00Z' },
    ],
    last_message: {
      id: 'msg-5',
      conversation_id: 'conv-2',
      sender_id: 'profile-student-1',
      content: 'Thank you for the feedback on my ML assignment!',
      created_at: msg(1440),
      sender: MOCK_PROFILES[0],
    },
    unread_count: 0,
    created_at: msg(2880),
  },
]

export const MOCK_MESSAGES: Record<string, Message[]> = {
  'conv-1': [
    { id: 'msg-1', conversation_id: 'conv-1', sender_id: 'profile-student-1', content: 'Good morning, Dr. Priya! I wanted to ask about the DBMS assignment deadline.', created_at: msg(120), sender: MOCK_PROFILES[0] },
    { id: 'msg-2', conversation_id: 'conv-1', sender_id: 'profile-faculty-1', content: 'Good morning Arjun! The deadline is this Friday. Do you need any help with the ER diagram?', created_at: msg(90), sender: MOCK_PROFILES[1] },
    { id: 'msg-3', conversation_id: 'conv-1', sender_id: 'profile-student-1', content: 'Yes, I am having trouble with the normalization part. Can I visit your office?', created_at: msg(75), sender: MOCK_PROFILES[0] },
    { id: 'msg-4', conversation_id: 'conv-1', sender_id: 'profile-faculty-1', content: 'Sure, I am available during office hours from 2-4 PM. You can also share your ER diagram draft beforehand.', created_at: msg(45), sender: MOCK_PROFILES[1] },
  ],
  'conv-2': [
    { id: 'msg-5', conversation_id: 'conv-2', sender_id: 'profile-faculty-2', content: 'Arjun, your linear regression implementation was quite good! Your RMSE score was one of the best in class.', created_at: msg(1500), sender: MOCK_PROFILES[4] },
    { id: 'msg-6', conversation_id: 'conv-2', sender_id: 'profile-student-1', content: 'Thank you for the feedback on my ML assignment!', created_at: msg(1440), sender: MOCK_PROFILES[0] },
  ],
}

// ============================================================
// Companies & Placements
// ============================================================

export const MOCK_COMPANIES: Company[] = [
  { id: 'company-1', name: 'Infosys', industry: 'IT Services', description: 'Global leader in technology services and consulting', website: 'https://infosys.com' },
  { id: 'company-2', name: 'TCS', industry: 'IT Services', description: 'Tata Consultancy Services — global IT services company', website: 'https://tcs.com' },
  { id: 'company-3', name: 'Google', industry: 'Technology', description: 'Search, Cloud, AI and software products', website: 'https://google.com' },
  { id: 'company-4', name: 'Wipro', industry: 'IT Services', description: 'IT, consulting and business process services', website: 'https://wipro.com' },
  { id: 'company-5', name: 'Amazon', industry: 'E-Commerce & Cloud', description: 'E-commerce, cloud computing, and AI', website: 'https://amazon.com' },
]

export const MOCK_PLACEMENTS: Placement[] = [
  {
    id: 'place-1',
    company_id: 'company-1',
    role: 'Systems Engineer',
    package_lpa: 4.5,
    location: 'Pune / Bangalore',
    work_mode: 'hybrid',
    description: 'Join Infosys as a Systems Engineer. Work on enterprise software solutions for global clients.',
    eligibility_criteria: { min_cgpa: 6.5, max_backlogs: 0, departments: ['dept-cs', 'dept-ece', 'dept-me', 'dept-ce'], courses: ['course-btech-cs', 'course-btech-ece'], semesters: [6, 8] },
    required_skills: ['Java', 'SQL', 'Problem Solving'],
    application_deadline: new Date(Date.now() + 8 * 24 * 60 * 60 * 1000).toISOString(),
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    company: MOCK_COMPANIES[0],
    is_applied: false,
    is_eligible: true,
  },
  {
    id: 'place-2',
    company_id: 'company-2',
    role: 'Assistant Software Engineer',
    package_lpa: 3.9,
    location: 'Chennai / Mumbai',
    work_mode: 'onsite',
    description: 'Build and maintain enterprise applications at TCS. Work with Fortune 500 clients globally.',
    eligibility_criteria: { min_cgpa: 6.0, max_backlogs: 0, departments: ['dept-cs', 'dept-ece'], courses: ['course-btech-cs', 'course-btech-ece'], semesters: [6, 8] },
    required_skills: ['C++', 'Java', 'Algorithms'],
    application_deadline: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000).toISOString(),
    created_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    company: MOCK_COMPANIES[1],
    is_applied: true,
    application_status: 'shortlisted',
    is_eligible: true,
  },
  {
    id: 'place-3',
    company_id: 'company-3',
    role: 'Software Engineering Intern',
    package_lpa: 8.0,
    location: 'Bangalore (Onsite)',
    work_mode: 'onsite',
    description: 'Summer internship at Google. Work on real products used by billions of people.',
    eligibility_criteria: { min_cgpa: 8.5, max_backlogs: 0, departments: ['dept-cs'], courses: ['course-btech-cs'], semesters: [6] },
    required_skills: ['Data Structures', 'Algorithms', 'System Design', 'Python/C++'],
    application_deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    company: MOCK_COMPANIES[2],
    is_applied: false,
    is_eligible: false, // Student CGPA is 8.4, needs 8.5
  },
  {
    id: 'place-4',
    company_id: 'company-4',
    role: 'Project Engineer',
    package_lpa: 5.5,
    location: 'Hyderabad',
    work_mode: 'hybrid',
    description: 'Work on cutting-edge digital transformation projects at Wipro.',
    eligibility_criteria: { min_cgpa: 7.0, max_backlogs: 0, departments: ['dept-cs', 'dept-ece'], courses: ['course-btech-cs', 'course-btech-ece'], semesters: [6, 8] },
    required_skills: ['Python', 'React', 'Cloud', 'Agile'],
    application_deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    company: MOCK_COMPANIES[3],
    is_applied: false,
    is_eligible: true,
  },
  {
    id: 'place-5',
    company_id: 'company-5',
    role: 'SDE Intern (AWS)',
    package_lpa: 12.0,
    location: 'Hyderabad / Bangalore',
    work_mode: 'onsite',
    description: 'Join Amazon as SDE Intern. Build large-scale distributed systems on AWS.',
    eligibility_criteria: { min_cgpa: 8.0, max_backlogs: 0, departments: ['dept-cs'], courses: ['course-btech-cs'], semesters: [6, 8] },
    required_skills: ['Data Structures', 'Algorithms', 'System Design', 'Java/Python'],
    application_deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000).toISOString(),
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    company: MOCK_COMPANIES[4],
    is_applied: false,
    is_eligible: true,
  },
]

export const MOCK_PLACEMENT_APPLICATIONS: PlacementApplication[] = [
  {
    id: 'app-1',
    placement_id: 'place-2',
    student_id: 'student-1',
    applied_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    status: 'shortlisted',
    placement: MOCK_PLACEMENTS[1],
  },
]

// ============================================================
// Notifications
// ============================================================

export const MOCK_NOTIFICATIONS: Notification[] = [
  {
    id: 'notif-1',
    user_id: 'profile-student-1',
    type: 'attendance_warning',
    title: 'Attendance Warning: ML Lab',
    body: 'Your attendance in ML Lab (CS606) has fallen to 64.3%. Minimum required is 75%. Please attend regularly.',
    created_at: msg(30),
  },
  {
    id: 'notif-2',
    user_id: 'profile-student-1',
    type: 'announcement',
    title: 'New Announcement: Exam Schedule',
    body: 'Mid-semester examination schedule has been released. Check the Announcements section.',
    created_at: msg(120),
  },
  {
    id: 'notif-3',
    user_id: 'profile-student-1',
    type: 'assignment',
    title: 'Assignment Due in 3 Days',
    body: 'ER Diagram for Library Management System (DBMS) is due on Friday.',
    created_at: msg(360),
    read_at: msg(240),
  },
  {
    id: 'notif-4',
    user_id: 'profile-student-1',
    type: 'placement',
    title: 'You are shortlisted at TCS!',
    body: 'Congratulations! You have been shortlisted for the Assistant Software Engineer position at TCS.',
    created_at: msg(1440),
    read_at: msg(1200),
  },
  {
    id: 'notif-5',
    user_id: 'profile-student-1',
    type: 'message',
    title: 'New message from Dr. Priya Nair',
    body: 'Sure, I am available during office hours from 2-4 PM...',
    created_at: msg(45),
  },
]

// ============================================================
// Demo Credentials
// ============================================================

export const DEMO_CREDENTIALS = [
  // Admin
  { role: 'Admin', email: 'sujeet@campusai.demo', password: 'Demo@1234', name: 'Sujeet (Admin)' },
  { role: 'Admin', email: 'admin@campusai.demo', password: 'Demo@1234', name: 'Sujeet (Principal Admin)' },
  
  // Faculty
  { role: 'Faculty', email: 'firdaus.faculty@campusai.demo', password: 'Demo@1234', name: 'Prof. Firdaus' },
  { role: 'Faculty', email: 'neha.faculty@campusai.demo', password: 'Demo@1234', name: 'Dr. Neha' },
  { role: 'Faculty', email: 'faculty@campusai.demo', password: 'Demo@1234', name: 'Dr. Priya Nair' },
  
  // Placement Officers
  { role: 'Placement Officer', email: 'arsh.placement@campusai.demo', password: 'Demo@1234', name: 'Arsh (Placement Officer)' },
  { role: 'Placement Officer', email: 'dhiraj.placement@campusai.demo', password: 'Demo@1234', name: 'Dhiraj (Placement Officer)' },
  { role: 'Placement Officer', email: 'placement@campusai.demo', password: 'Demo@1234', name: 'Ms. Sneha Patel' },
  
  // Students
  { role: 'Student', email: 'arsh.student@campusai.demo', password: 'Demo@1234', name: 'Arsh (Student)' },
  { role: 'Student', email: 'dheeraj.student@campusai.demo', password: 'Demo@1234', name: 'Dheeraj (Student)' },
  { role: 'Student', email: 'firdaus.student@campusai.demo', password: 'Demo@1234', name: 'Firdaus (Student)' },
  { role: 'Student', email: 'neha.student@campusai.demo', password: 'Demo@1234', name: 'Neha (Student)' },
  { role: 'Student', email: 'prathamesh.student@campusai.demo', password: 'Demo@1234', name: 'Prathamesh (Student)' },
  { role: 'Student', email: 'shreya.student@campusai.demo', password: 'Demo@1234', name: 'Shreya (Student)' },
  { role: 'Student', email: 'srushti.student@campusai.demo', password: 'Demo@1234', name: 'Srushti (Student)' },
  { role: 'Student', email: 'daksh.student@campusai.demo', password: 'Demo@1234', name: 'Daksh (Student)' },
  { role: 'Student', email: 'student@campusai.demo', password: 'Demo@1234', name: 'Arjun Sharma' },
]
