// ============================================================
// Core User & System Types
// ============================================================

export type UserRole = 'student' | 'faculty' | 'admin' | 'placement_officer'

export interface SoftDeletable {
  is_deleted?: boolean
  deleted_at?: string | null
  deleted_by?: string | null
  deleted_by_name?: string | null
}

export interface DeletedItemRecord {
  id: string
  title: string
  module: string
  deleted_at: string
  deleted_by?: string | null
  deleted_by_name?: string | null
  metadata?: Record<string, any>
  originalItem?: any
}

export interface Profile {
  id: string
  email: string
  name: string
  role: UserRole
  avatar_url?: string
  phone?: string
  department_id?: string
  created_at: string
}

export interface Student {
  id: string
  profile_id: string
  roll_no: string
  department_id: string
  course_id: string
  current_semester: number
  section: string
  cgpa: number
  admission_year: number
  profile: Profile
  department?: Department
  course?: Course
}

export interface Faculty {
  id: string
  profile_id: string
  employee_id: string
  department_id: string
  designation: string
  specialization: string
  joining_date: string
  profile: Profile
  department?: Department
}

export interface Admin {
  id: string
  profile_id: string
  employee_id: string
  profile: Profile
}

export interface PlacementOfficer {
  id: string
  profile_id: string
  employee_id: string
  profile: Profile
}

export interface Department extends SoftDeletable {
  id: string
  name: string
  code: string
  hod_id?: string
  description?: string
  created_at?: string
}

export interface Course extends SoftDeletable {
  id: string
  name: string
  code: string
  department_id: string
  duration_years?: number
  duration?: string
  total_semesters?: number
  description?: string
  department?: Department
  created_at?: string
}

export interface Subject extends SoftDeletable {
  id: string
  name: string
  code: string
  department_id?: string
  course_id?: string
  semester?: number
  credits: number
  subject_type: 'theory' | 'lab' | 'elective'
  department?: Department
  course?: Course
  created_at?: string
}

export type TimetableStatus = 'scheduled' | 'rescheduled' | 'cancelled' | 'completed'

export interface TimetableEntry extends SoftDeletable {
  id: string
  subject_id: string
  faculty_id: string
  section: string
  day_of_week: number
  start_time: string
  end_time: string
  room: string
  status?: TimetableStatus
  week_number?: number
  academic_term?: string
  academic_year?: string
  notes?: string
  subject?: Subject
  faculty?: Faculty
}

export interface ClashValidationResult {
  hasClash: boolean
  conflictingClass?: TimetableEntry
  message?: string
  type?: 'room' | 'faculty' | 'section' | 'time'
}

export interface AcademicYear {
  id: string
  year_name: string
  start_date: string
  end_date: string
  is_current: boolean
  status: 'active' | 'inactive' | 'archived'
  created_at?: string
}

export interface Semester {
  id: string
  name: string
  year: number
  semester_number: number
  start_date?: string
  end_date?: string
  status: 'active' | 'completed' | 'upcoming'
}

export interface Section {
  id: string
  name: string
  course_id: string
  semester_id: string
  department_id: string
  academic_year: string
  course?: Course
  department?: Department
  semester?: Semester
}

export interface FacultySubjectAssignment {
  id: string
  faculty_id: string
  subject_id: string
  section_id: string
  academic_year: string
  faculty?: Faculty
  subject?: Subject
  section?: Section
}

export interface Assessment extends SoftDeletable {
  id: string
  name: string
  type: 'internal' | 'quiz' | 'practical' | 'midterm' | 'final' | 'other'
  course_id?: string
  semester_id?: string
  section_id?: string
  subject_id: string
  faculty_id: string
  assessment_date: string
  max_marks: number
  instructions?: string
  status: 'draft' | 'published' | 'closed'
  created_at?: string
  subject?: Subject
  faculty?: Faculty
  section?: Section
}

export interface AssessmentMark {
  id: string
  assessment_id: string
  student_id: string
  marks_obtained: number
  remarks?: string
  graded_by?: string
  student?: Student
  assessment?: Assessment
}

export interface StudyMaterial extends SoftDeletable {
  id: string
  title: string
  description?: string
  subject_id: string
  faculty_id: string
  section_id?: string
  topic?: string
  content_type: 'pdf' | 'doc' | 'ppt' | 'xls' | 'image' | 'video_link' | 'link' | 'notes'
  file_url?: string
  external_link?: string
  visibility: 'class' | 'department' | 'public' | 'private'
  published_at: string
  created_at?: string
  subject?: Subject
  faculty?: Faculty
}

export interface LessonPlan extends SoftDeletable {
  id: string
  subject_id: string
  faculty_id: string
  section_id: string
  unit: string
  topic: string
  planned_date?: string
  completed_date?: string
  status: 'planned' | 'in_progress' | 'completed'
  notes?: string
  reference_material?: string
  subject?: Subject
  faculty?: Faculty
}

export interface CourseSyllabusProgress {
  subject_id: string
  subject_name: string
  subject_code: string
  credits: number
  total_topics: number
  completed_topics: number
  in_progress_topics: number
  pending_topics: number
  coverage_percentage: number
  estimated_hours_required: number
  topics: LessonPlan[]
}

export interface AutoScheduleSlot {
  id?: string
  day_of_week: number
  start_time: string
  end_time: string
  subject_id: string
  subject_code: string
  subject_name: string
  room: string
  section: string
  faculty_id: string
  faculty_name: string
  topic_covered?: string
  academic_term?: string
}

export interface AutoScheduleResult {
  success: boolean
  generatedSlots: AutoScheduleSlot[]
  totalLecturesScheduled: number
  totalWeeklyHours: number
  unassignedTopicsCount: number
  projectedCompletionWeeks: number
  summary: string
  clashesDetected: string[]
}

export interface FacultyRemark {
  id: string
  student_id: string
  faculty_id: string
  subject_id?: string
  category: 'academic' | 'attendance' | 'discipline' | 'performance' | 'general'
  remark: string
  is_private: boolean
  created_at: string
  faculty?: Faculty
  student?: Student
}

export interface AuditLog {
  id: string
  user_id?: string
  action: string
  entity_type: string
  entity_id?: string
  metadata?: Record<string, any>
  created_at: string
  user?: Profile
}

export interface FacultyClass {
  id: string
  subject_id: string
  subject_name: string
  subject_code: string
  course_name: string
  semester_number: number
  section_name: string
  department_name: string
  academic_year: string
  student_count: number
  credits: number
  subject_type: 'theory' | 'lab' | 'elective'
  subject?: Subject
  section?: Section
}

// ============================================================
// Attendance Types
// ============================================================

export interface AttendanceRecord {
  id: string
  student_id: string
  subject_id: string
  date: string
  status: 'present' | 'absent' | 'late' | 'excused'
  marked_by: string
  subject?: Subject
  remarks?: string
}

export interface SubjectAttendanceSummary {
  subject_id: string
  subject_name: string
  subject_code: string
  total_classes: number
  attended: number
  percentage: number
  status: 'safe' | 'warning' | 'critical'
}

export interface AttendanceSummary {
  overall_percentage: number
  total_classes: number
  attended: number
  by_subject: SubjectAttendanceSummary[]
}

// ============================================================
// Assignment Types
// ============================================================

export type AssignmentStatus = 'pending' | 'submitted' | 'late' | 'graded'

export interface Assignment extends SoftDeletable {
  id: string
  title: string
  description: string
  subject_id: string
  faculty_id: string
  section: string
  due_date: string
  max_marks: number
  attachment_url?: string
  created_at: string
  subject?: Subject
  faculty?: Faculty
  is_submitted?: boolean
}

export interface AssignmentSubmission {
  id: string
  assignment_id: string
  student_id: string
  submitted_at: string
  file_url?: string
  marks?: number
  feedback?: string
  status: AssignmentStatus
  assignment?: Assignment
  student?: Student
}

// ============================================================
// Results Types
// ============================================================

export interface Result {
  id: string
  student_id: string
  subject_id: string
  semester: number
  internal_marks: number
  external_marks: number
  total: number
  max_total: number
  grade: string
  grade_point: number
  subject?: Subject
}

export interface SemesterResult {
  semester: number
  sgpa: number
  results: Result[]
}

// ============================================================
// Announcement Types
// ============================================================

export type AnnouncementCategory =
  | 'academic'
  | 'examination'
  | 'placement'
  | 'events'
  | 'general'
  | 'emergency'
export type AnnouncementPriority = 'low' | 'medium' | 'high' | 'urgent'

export interface Announcement extends SoftDeletable {
  id: string
  title: string
  content: string
  category: AnnouncementCategory
  priority: AnnouncementPriority
  department_id?: string
  author_id?: string
  published_at?: string
  created_at?: string
  expires_at?: string
  attachment_url?: string
  author?: Profile
  is_read?: boolean
  is_pinned?: boolean
  target_role?: string
}

// ============================================================
// Events & Workshops Types
// ============================================================

export interface Event extends SoftDeletable {
  id: string
  title: string
  description: string
  event_date: string
  event_time: string
  start_date?: string
  end_date?: string
  venue: string
  organizer: string
  category: string
  event_type?: string
  registration_deadline?: string
  capacity?: number
  banner_url?: string
  created_at: string
  is_registered?: boolean
  registrations_count?: number
}

export interface Workshop extends SoftDeletable {
  id: string
  title: string
  speaker: string
  instructor?: string
  speaker_bio?: string
  topic: string
  workshop_date: string
  start_date?: string
  workshop_time: string
  duration_hours: number
  venue: string
  total_seats: number
  registered_seats: number
  registration_deadline: string
  description: string
  created_at: string
  is_registered?: boolean
}

// ============================================================
// Activities Types
// ============================================================

export type ActivityCategory =
  | 'hackathon'
  | 'competition'
  | 'certification'
  | 'workshop'
  | 'seminar'
  | 'sports'
  | 'club'
  | 'volunteering'
  | 'project'
  | 'other'

export interface Activity extends SoftDeletable {
  id: string
  student_id: string
  title: string
  category: ActivityCategory
  description?: string
  date: string
  organizer?: string
  certificate_url?: string
  created_at: string
}

// ============================================================
// Messaging Types
// ============================================================

export interface Conversation {
  id: string
  type: 'direct' | 'group'
  name?: string
  participants: ConversationParticipant[]
  last_message?: Message
  unread_count: number
  created_at: string
}

export interface ConversationParticipant {
  id?: string
  user_id?: string
  conversation_id?: string
  profile_id?: string
  role?: 'member' | 'admin'
  last_read_at?: string
  joined_at?: string
  profile: Profile
}

export interface Message {
  id: string
  conversation_id: string
  sender_id: string
  content: string
  message_type?: 'text' | 'image' | 'file' | 'system'
  attachment_url?: string
  created_at: string
  read_at?: string
  sender?: Profile
}

// ============================================================
// Placement Types
// ============================================================

export type ApplicationStatus =
  | 'applied'
  | 'shortlisted'
  | 'interview'
  | 'selected'
  | 'rejected'
  | 'withdrawn'

export interface Company {
  id: string
  name: string
  logo_url?: string
  industry: string
  description?: string
  website?: string
  tier?: string
}

export interface Placement extends SoftDeletable {
  id: string
  company_id: string
  role: string
  title?: string
  package_lpa: number
  package_ctc?: string
  location: string
  work_mode?: 'onsite' | 'remote' | 'hybrid'
  description: string
  eligibility_criteria: PlacementEligibility
  eligibility_cgpa?: number
  required_skills: string[]
  application_deadline: string
  deadline?: string
  created_at: string
  company?: Company
  is_applied?: boolean
  application_status?: ApplicationStatus
  is_eligible?: boolean
}

export interface PlacementEligibility {
  min_cgpa: number
  max_backlogs: number
  departments: string[]
  courses: string[]
  semesters: number[]
}

export interface PlacementApplication {
  id: string
  placement_id: string
  student_id: string
  applied_at: string
  status: ApplicationStatus
  notes?: string
  placement?: Placement
}

// ============================================================
// Notification Types
// ============================================================

export type NotificationType =
  | 'announcement'
  | 'assignment'
  | 'attendance_warning'
  | 'event'
  | 'workshop'
  | 'placement'
  | 'result'
  | 'message'
  | 'timetable_change'
  | 'system'

export interface Notification {
  id: string
  user_id: string
  type: NotificationType
  title: string
  body: string
  data?: Record<string, unknown>
  read_at?: string
  created_at: string
}

// ============================================================
// AI Types
// ============================================================

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  created_at: string
  isStreaming?: boolean
}

export interface ChatConversation {
  id: string
  title: string
  messages: ChatMessage[]
  created_at: string
  updated_at: string
}

// ============================================================
// Auth Context Types
// ============================================================

export interface AuthUser {
  profile: Profile
  student?: Student
  faculty?: Faculty
  admin?: Admin
  placement_officer?: PlacementOfficer
}
