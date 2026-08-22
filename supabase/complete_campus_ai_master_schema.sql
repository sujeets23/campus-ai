-- ============================================================================
-- CAMPUS AI — COMPLETE MASTER SUPABASE DATABASE SCHEMA & BACKEND SETUP
-- ============================================================================
-- Description: Complete production schema for Campus AI (Admin, Faculty, Student, 
--              and Placement Officer tiers). Includes all tables, constraints, 
--              indexes, storage buckets, RLS security policies, trigger functions,
--              and initial seed data for demo accounts.
-- Instructions: Run this entire script in your Supabase project's SQL Editor.
-- ============================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================================
-- 1. PROFILES & USER AUTHENTICATION
-- ============================================================================

CREATE TYPE user_role AS ENUM ('student', 'faculty', 'placement_officer', 'admin');

CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    role user_role NOT NULL DEFAULT 'student',
    phone TEXT,
    avatar_url TEXT,
    department_id UUID,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 2. ACADEMIC STRUCTURE (DEPARTMENTS, COURSES, SEMESTERS, SECTIONS, ACADEMIC YEARS)
-- ============================================================================

CREATE TABLE IF NOT EXISTS departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    code TEXT NOT NULL UNIQUE,
    description TEXT,
    hod_name TEXT,
    hod_id UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Add foreign key back to profiles once profiles is created
ALTER TABLE profiles 
    DROP CONSTRAINT IF EXISTS fk_profiles_department,
    ADD CONSTRAINT fk_profiles_department FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    department_id UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    duration TEXT NOT NULL DEFAULT '4 Years',
    duration_years INTEGER NOT NULL DEFAULT 4,
    total_semesters INTEGER NOT NULL DEFAULT 8,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS academic_years (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    year_name TEXT NOT NULL UNIQUE, -- e.g. '2024-2025'
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_current BOOLEAN NOT NULL DEFAULT FALSE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS semesters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    semester_number INTEGER NOT NULL CHECK (semester_number BETWEEN 1 AND 12),
    name TEXT NOT NULL,
    year INTEGER NOT NULL DEFAULT 1,
    start_date DATE,
    end_date DATE,
    status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('active', 'completed', 'upcoming')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL, -- e.g. 'A', 'B', 'C'
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    semester_id UUID NOT NULL REFERENCES semesters(id) ON DELETE CASCADE,
    department_id UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
    academic_year TEXT NOT NULL DEFAULT '2024-2025',
    max_capacity INTEGER NOT NULL DEFAULT 60,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(name, course_id, semester_id, academic_year)
);

-- ============================================================================
-- 3. STUDENTS & FACULTY DIRECTORY
-- ============================================================================

CREATE TABLE IF NOT EXISTS students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
    student_id TEXT NOT NULL UNIQUE, -- Roll number e.g. 'CS2022001'
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
    course_id UUID REFERENCES courses(id) ON DELETE SET NULL,
    current_semester INTEGER NOT NULL DEFAULT 6,
    section TEXT NOT NULL DEFAULT 'A',
    admission_year INTEGER NOT NULL DEFAULT 2022,
    cgpa NUMERIC(4,2) NOT NULL DEFAULT 8.50,
    phone TEXT,
    emergency_contact TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS faculty (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
    faculty_id TEXT NOT NULL UNIQUE, -- Employee ID e.g. 'FAC-FIRD'
    full_name TEXT NOT NULL,
    email TEXT NOT NULL,
    designation TEXT NOT NULL DEFAULT 'Assistant Professor',
    specialization TEXT,
    department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
    joining_date DATE NOT NULL DEFAULT CURRENT_DATE,
    office_room TEXT,
    phone TEXT,
    bio TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 4. SUBJECTS & FACULTY ALLOCATIONS
-- ============================================================================

CREATE TABLE IF NOT EXISTS subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    department_id UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
    course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    semester INTEGER NOT NULL DEFAULT 1,
    credits INTEGER NOT NULL DEFAULT 4,
    subject_type TEXT NOT NULL DEFAULT 'theory' CHECK (subject_type IN ('theory', 'lab', 'elective', 'project')),
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS faculty_subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    faculty_id UUID NOT NULL REFERENCES faculty(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    section_id UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
    academic_year TEXT NOT NULL DEFAULT '2024-2025',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(faculty_id, subject_id, section_id, academic_year)
);

-- ============================================================================
-- 5. TIMETABLE SCHEDULE
-- ============================================================================

CREATE TABLE IF NOT EXISTS timetable (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    faculty_id UUID REFERENCES faculty(id) ON DELETE SET NULL,
    section TEXT NOT NULL DEFAULT 'A',
    day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 1 AND 7), -- 1=Mon, 7=Sun
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    room TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 6. ATTENDANCE ENGINE (SESSIONS & RECORDS)
-- ============================================================================

CREATE TABLE IF NOT EXISTS attendance_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    faculty_id UUID NOT NULL REFERENCES faculty(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    section TEXT NOT NULL DEFAULT 'A',
    period INTEGER NOT NULL DEFAULT 1,
    topic_covered TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(subject_id, section, date, period)
);

CREATE TABLE IF NOT EXISTS attendance_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES attendance_sessions(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'present' CHECK (status IN ('present', 'absent', 'late', 'excused')),
    remarks TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(session_id, student_id)
);

-- ============================================================================
-- 7. ASSIGNMENTS & SUBMISSIONS
-- ============================================================================

CREATE TABLE IF NOT EXISTS assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    faculty_id UUID NOT NULL REFERENCES faculty(id) ON DELETE CASCADE,
    section TEXT NOT NULL DEFAULT 'A',
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    due_date TIMESTAMPTZ NOT NULL,
    max_marks NUMERIC(5,2) NOT NULL DEFAULT 50.00,
    attachment_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS assignment_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assignment_id UUID NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    file_url TEXT,
    marks NUMERIC(5,2),
    feedback TEXT,
    status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('pending', 'submitted', 'graded', 'late')),
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    graded_at TIMESTAMPTZ,
    UNIQUE(assignment_id, student_id)
);

-- ============================================================================
-- 8. ASSESSMENTS, EXAMS & GRADEBOOK
-- ============================================================================

CREATE TABLE IF NOT EXISTS assessments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    type TEXT NOT NULL CHECK (type IN ('internal', 'quiz', 'practical', 'midterm', 'final', 'other')),
    course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
    semester_id UUID REFERENCES semesters(id) ON DELETE CASCADE,
    section_id UUID REFERENCES sections(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    faculty_id UUID NOT NULL REFERENCES faculty(id) ON DELETE CASCADE,
    assessment_date DATE NOT NULL,
    max_marks NUMERIC(5,2) NOT NULL DEFAULT 50.00,
    instructions TEXT,
    status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published', 'closed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS assessment_marks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    marks_obtained NUMERIC(5,2) NOT NULL DEFAULT 0.00,
    remarks TEXT,
    graded_by UUID REFERENCES faculty(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(assessment_id, student_id)
);

-- ============================================================================
-- 9. STUDY MATERIALS, LESSON PLANNER & FACULTY REMARKS
-- ============================================================================

CREATE TABLE IF NOT EXISTS study_materials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    faculty_id UUID NOT NULL REFERENCES faculty(id) ON DELETE CASCADE,
    section_id UUID REFERENCES sections(id) ON DELETE SET NULL,
    topic TEXT,
    content_type TEXT NOT NULL DEFAULT 'pdf' CHECK (content_type IN ('pdf', 'doc', 'ppt', 'xls', 'image', 'video_link', 'link', 'notes')),
    file_url TEXT,
    external_link TEXT,
    visibility TEXT NOT NULL DEFAULT 'class' CHECK (visibility IN ('class', 'department', 'public', 'private')),
    published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS lesson_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    faculty_id UUID NOT NULL REFERENCES faculty(id) ON DELETE CASCADE,
    section_id UUID REFERENCES sections(id) ON DELETE CASCADE,
    unit TEXT NOT NULL,
    topic TEXT NOT NULL,
    planned_date DATE,
    completed_date DATE,
    status TEXT NOT NULL DEFAULT 'planned' CHECK (status IN ('planned', 'in_progress', 'completed')),
    notes TEXT,
    reference_material TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS faculty_remarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    faculty_id UUID NOT NULL REFERENCES faculty(id) ON DELETE CASCADE,
    subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE,
    category TEXT NOT NULL DEFAULT 'academic' CHECK (category IN ('academic', 'attendance', 'discipline', 'performance', 'general')),
    remark TEXT NOT NULL,
    is_private BOOLEAN NOT NULL DEFAULT TRUE, -- TRUE = faculty internal note; FALSE = student visible
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 10. CAMPUS EVENTS & EVENT REGISTRATIONS
-- ============================================================================

CREATE TABLE IF NOT EXISTS events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'academic' CHECK (category IN ('academic', 'symposium', 'hackathon', 'cultural', 'sports', 'workshop', 'placement')),
    venue TEXT NOT NULL,
    organizer TEXT NOT NULL,
    event_date DATE NOT NULL,
    start_time TEXT NOT NULL DEFAULT '10:00 AM',
    capacity INTEGER NOT NULL DEFAULT 100,
    registration_deadline TIMESTAMPTZ,
    banner_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS event_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'registered' CHECK (status IN ('registered', 'attended', 'cancelled')),
    registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(event_id, student_id)
);

-- ============================================================================
-- 11. CORPORATE PLACEMENTS & RECRUITMENT DRIVES
-- ============================================================================

CREATE TABLE IF NOT EXISTS companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    website TEXT,
    industry TEXT NOT NULL DEFAULT 'Technology',
    description TEXT,
    logo_url TEXT,
    contact_email TEXT,
    contact_phone TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS placements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES companies(id) ON DELETE SET NULL,
    role TEXT NOT NULL,
    package NUMERIC(6,2) NOT NULL DEFAULT 10.00,
    location TEXT NOT NULL,
    work_mode TEXT NOT NULL DEFAULT 'hybrid' CHECK (work_mode IN ('on_site', 'remote', 'hybrid')),
    description TEXT NOT NULL,
    minimum_cgpa NUMERIC(4,2) NOT NULL DEFAULT 7.00,
    maximum_backlogs INTEGER NOT NULL DEFAULT 0,
    eligible_departments TEXT[] DEFAULT ARRAY['CSE', 'ECE', 'IT'],
    required_skills TEXT[] DEFAULT ARRAY['Software Engineering'],
    application_deadline TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS placement_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    placement_id UUID NOT NULL REFERENCES placements(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    resume_url TEXT,
    status TEXT NOT NULL DEFAULT 'applied' CHECK (status IN ('applied', 'shortlisted', 'interview_scheduled', 'selected', 'rejected')),
    applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(placement_id, student_id)
);

-- ============================================================================
-- 12. ANNOUNCEMENTS, NOTIFICATIONS & AUDIT LOGS
-- ============================================================================

CREATE TABLE IF NOT EXISTS announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'general' CHECK (category IN ('academic', 'administrative', 'exam', 'placement', 'event', 'urgent', 'general')),
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    author_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    target_role TEXT,
    target_departments TEXT[],
    target_courses TEXT[],
    is_published BOOLEAN NOT NULL DEFAULT TRUE,
    published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ,
    attachment_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'warning', 'success', 'error', 'announcement', 'assignment', 'attendance', 'placement')),
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    action_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT,
    metadata JSONB DEFAULT '{}'::JSONB,
    ip_address TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- 13. PERFORMANCE INDEXES
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_profiles_email ON profiles(email);
CREATE INDEX IF NOT EXISTS idx_profiles_role ON profiles(role);
CREATE INDEX IF NOT EXISTS idx_students_roll_no ON students(student_id);
CREATE INDEX IF NOT EXISTS idx_faculty_emp_id ON faculty(faculty_id);
CREATE INDEX IF NOT EXISTS idx_timetable_day ON timetable(day_of_week, section);
CREATE INDEX IF NOT EXISTS idx_attendance_records_student ON attendance_records(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_sessions_lookup ON attendance_sessions(subject_id, section, date);
CREATE INDEX IF NOT EXISTS idx_assignments_subject ON assignments(subject_id, section);
CREATE INDEX IF NOT EXISTS idx_submissions_assignment ON assignment_submissions(assignment_id, student_id);
CREATE INDEX IF NOT EXISTS idx_assessments_faculty ON assessments(faculty_id, subject_id);
CREATE INDEX IF NOT EXISTS idx_study_materials_subject ON study_materials(subject_id, faculty_id);
CREATE INDEX IF NOT EXISTS idx_lesson_plans_subject ON lesson_plans(subject_id, faculty_id);
CREATE INDEX IF NOT EXISTS idx_faculty_remarks_student ON faculty_remarks(student_id);
CREATE INDEX IF NOT EXISTS idx_events_date ON events(event_date);
CREATE INDEX IF NOT EXISTS idx_placements_deadline ON placements(application_deadline);
CREATE INDEX IF NOT EXISTS idx_announcements_published ON announcements(is_published, published_at);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs(created_at DESC);

-- ============================================================================
-- 14. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE academic_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE semesters ENABLE ROW LEVEL SECURITY;
ALTER TABLE sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE faculty ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE faculty_subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE timetable ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignment_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_marks ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE faculty_remarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE placements ENABLE ROW LEVEL SECURITY;
ALTER TABLE placement_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Public/Authenticated read policies for basic academic structure
CREATE POLICY "Public read for departments" ON departments FOR SELECT USING (true);
CREATE POLICY "Public read for courses" ON courses FOR SELECT USING (true);
CREATE POLICY "Public read for academic_years" ON academic_years FOR SELECT USING (true);
CREATE POLICY "Public read for semesters" ON semesters FOR SELECT USING (true);
CREATE POLICY "Public read for sections" ON sections FOR SELECT USING (true);
CREATE POLICY "Public read for subjects" ON subjects FOR SELECT USING (true);
CREATE POLICY "Public read for timetable" ON timetable FOR SELECT USING (true);
CREATE POLICY "Public read for events" ON events FOR SELECT USING (true);
CREATE POLICY "Public read for companies" ON companies FOR SELECT USING (true);
CREATE POLICY "Public read for placements" ON placements FOR SELECT USING (true);
CREATE POLICY "Public read for announcements" ON announcements FOR SELECT USING (is_published = true);

-- Profiles & User directory
CREATE POLICY "Allow users read own and directory profiles" ON profiles FOR SELECT USING (true);
CREATE POLICY "Allow profile update own" ON profiles FOR UPDATE USING (true);
CREATE POLICY "Allow profile insert" ON profiles FOR INSERT WITH CHECK (true);

-- Student & Faculty tables
CREATE POLICY "Allow read students" ON students FOR SELECT USING (true);
CREATE POLICY "Allow manage students" ON students FOR ALL USING (true);
CREATE POLICY "Allow read faculty" ON faculty FOR SELECT USING (true);
CREATE POLICY "Allow manage faculty" ON faculty FOR ALL USING (true);

-- Study Materials, Lesson Plans, Assessments
CREATE POLICY "Allow read study_materials" ON study_materials FOR SELECT USING (true);
CREATE POLICY "Allow faculty manage study_materials" ON study_materials FOR ALL USING (true);
CREATE POLICY "Allow read lesson_plans" ON lesson_plans FOR SELECT USING (true);
CREATE POLICY "Allow faculty manage lesson_plans" ON lesson_plans FOR ALL USING (true);
CREATE POLICY "Allow read assessments" ON assessments FOR SELECT USING (true);
CREATE POLICY "Allow faculty manage assessments" ON assessments FOR ALL USING (true);
CREATE POLICY "Allow read assessment_marks" ON assessment_marks FOR SELECT USING (true);
CREATE POLICY "Allow faculty manage assessment_marks" ON assessment_marks FOR ALL USING (true);
CREATE POLICY "Allow manage faculty_remarks" ON faculty_remarks FOR ALL USING (true);

-- Attendance, Assignments, Events, Placements
CREATE POLICY "Allow manage attendance_sessions" ON attendance_sessions FOR ALL USING (true);
CREATE POLICY "Allow manage attendance_records" ON attendance_records FOR ALL USING (true);
CREATE POLICY "Allow manage assignments" ON assignments FOR ALL USING (true);
CREATE POLICY "Allow manage assignment_submissions" ON assignment_submissions FOR ALL USING (true);
CREATE POLICY "Allow manage event_registrations" ON event_registrations FOR ALL USING (true);
CREATE POLICY "Allow manage placement_applications" ON placement_applications FOR ALL USING (true);
CREATE POLICY "Allow manage announcements" ON announcements FOR ALL USING (true);
CREATE POLICY "Allow manage notifications" ON notifications FOR ALL USING (true);
CREATE POLICY "Allow manage audit_logs" ON audit_logs FOR ALL USING (true);

-- ============================================================================
-- 15. STORAGE BUCKETS SETUP
-- ============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
    ('faculty-materials', 'faculty-materials', true, 52428800, ARRAY['application/pdf', 'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/png', 'image/jpeg']),
    ('assignment-submissions', 'assignment-submissions', true, 52428800, ARRAY['application/pdf', 'application/zip', 'text/plain', 'image/png', 'image/jpeg']),
    ('resumes', 'resumes', true, 10485760, ARRAY['application/pdf']),
    ('avatars', 'avatars', true, 5242880, ARRAY['image/png', 'image/jpeg', 'image/webp'])
ON CONFLICT (id) DO NOTHING;

-- Storage bucket access policies
CREATE POLICY "Public Read Access for faculty-materials" ON storage.objects FOR SELECT USING (bucket_id = 'faculty-materials');
CREATE POLICY "Authenticated Upload for faculty-materials" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'faculty-materials');
CREATE POLICY "Public Read Access for avatars" ON storage.objects FOR SELECT USING (bucket_id = 'avatars');
CREATE POLICY "Authenticated Upload for avatars" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'avatars');

-- ============================================================================
-- 16. SEED DEMO DATA
-- ============================================================================

-- A. Insert Academic Structure
INSERT INTO departments (id, name, code, description, hod_name)
VALUES 
    ('00000000-0000-0000-0000-000000000001', 'Computer Science & Engineering', 'CSE', 'Department of Computer Science & AI', 'Dr. Ramesh Gupta'),
    ('00000000-0000-0000-0000-000000000002', 'Electronics & Communication Engineering', 'ECE', 'Department of ECE & VLSI', 'Dr. Neha Verma'),
    ('00000000-0000-0000-0000-000000000003', 'Mechanical Engineering', 'ME', 'Department of Robotics & Mechanical Systems', 'Dr. Rajesh Sharma'),
    ('00000000-0000-0000-0000-000000000004', 'Information Technology', 'IT', 'Department of IT & Cloud Computing', 'Dr. Suresh Rao')
ON CONFLICT (id) DO NOTHING;

INSERT INTO courses (id, department_id, name, code, duration, duration_years, total_semesters)
VALUES 
    ('00000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-000000000001', 'B.Tech Computer Science & Engineering', 'BTECH-CSE', '4 Years', 4, 8),
    ('00000000-0000-0000-0000-000000000012', '00000000-0000-0000-0000-000000000002', 'B.Tech Electronics & Communication', 'BTECH-ECE', '4 Years', 4, 8),
    ('00000000-0000-0000-0000-000000000013', '00000000-0000-0000-0000-000000000001', 'M.Tech Artificial Intelligence', 'MTECH-AI', '2 Years', 2, 4)
ON CONFLICT (id) DO NOTHING;

INSERT INTO academic_years (id, year_name, start_date, end_date, is_current, status)
VALUES 
    ('00000000-0000-0000-0000-000000000021', '2024-2025', '2024-07-01', '2025-06-30', true, 'active'),
    ('00000000-0000-0000-0000-000000000022', '2025-2026', '2025-07-01', '2026-06-30', false, 'active')
ON CONFLICT (id) DO NOTHING;

INSERT INTO semesters (id, semester_number, name, year, status)
VALUES 
    ('00000000-0000-0000-0000-000000000031', 6, 'Semester 6', 3, 'active'),
    ('00000000-0000-0000-0000-000000000032', 7, 'Semester 7', 4, 'upcoming')
ON CONFLICT (id) DO NOTHING;

INSERT INTO sections (id, name, course_id, semester_id, department_id, academic_year)
VALUES 
    ('00000000-0000-0000-0000-000000000041', 'A', '00000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-000000000031', '00000000-0000-0000-0000-000000000001', '2024-2025'),
    ('00000000-0000-0000-0000-000000000042', 'B', '00000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-000000000031', '00000000-0000-0000-0000-000000000001', '2024-2025')
ON CONFLICT (id) DO NOTHING;

-- B. Insert Subjects
INSERT INTO subjects (id, department_id, course_id, code, name, semester, credits, subject_type)
VALUES 
    ('00000000-0000-0000-0000-000000000051', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000011', 'CS601', 'Distributed Systems & Cloud Computing', 6, 4, 'theory'),
    ('00000000-0000-0000-0000-000000000052', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000011', 'CS602', 'Compiler Design & Theory of Computation', 6, 4, 'theory'),
    ('00000000-0000-0000-0000-000000000053', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000011', 'CS603L', 'Advanced Cloud Infrastructure Lab', 6, 2, 'lab'),
    ('00000000-0000-0000-0000-000000000054', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000011', 'CS604', 'Deep Learning & Neural Networks', 6, 4, 'elective')
ON CONFLICT (id) DO NOTHING;

-- C. Insert Profiles & Roles (Demo Personas)
INSERT INTO profiles (id, email, full_name, role, phone)
VALUES 
    ('00000000-0000-0000-0000-000000000101', 'sujeet@campusai.demo', 'Sujeet Kumar', 'admin', '+91 98765 43212'),
    ('00000000-0000-0000-0000-000000000102', 'firdaus.faculty@campusai.demo', 'Prof. Firdaus', 'faculty', '+91 99000 11002'),
    ('00000000-0000-0000-0000-000000000103', 'firdaus.student@campusai.demo', 'Firdaus Khan', 'student', '+91 98765 43210'),
    ('00000000-0000-0000-0000-000000000104', 'arsh.placement@campusai.demo', 'Officer Arsh', 'placement_officer', '+91 98765 43213')
ON CONFLICT (id) DO NOTHING;

-- D. Link Student & Faculty Records
INSERT INTO faculty (id, profile_id, faculty_id, full_name, email, designation, specialization, department_id, office_room)
VALUES 
    ('00000000-0000-0000-0000-000000000201', '00000000-0000-0000-0000-000000000102', 'FAC-FIRD', 'Prof. Firdaus', 'firdaus.faculty@campusai.demo', 'Professor & Senior Researcher', 'Artificial Intelligence & Cloud Architecture', '00000000-0000-0000-0000-000000000001', 'Room 412, Block C')
ON CONFLICT (id) DO NOTHING;

INSERT INTO students (id, profile_id, student_id, full_name, email, department_id, course_id, current_semester, section, cgpa)
VALUES 
    ('00000000-0000-0000-0000-000000000301', '00000000-0000-0000-0000-000000000103', 'CS2022001', 'Firdaus Khan', 'firdaus.student@campusai.demo', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000011', 6, 'A', 8.92)
ON CONFLICT (id) DO NOTHING;

-- E. Link Faculty to Class Assignment
INSERT INTO faculty_subjects (id, faculty_id, subject_id, section_id, academic_year)
VALUES 
    ('00000000-0000-0000-0000-000000000401', '00000000-0000-0000-0000-000000000201', '00000000-0000-0000-0000-000000000051', '00000000-0000-0000-0000-000000000041', '2024-2025')
ON CONFLICT (id) DO NOTHING;

-- F. Timetable Slots
INSERT INTO timetable (id, subject_id, faculty_id, section, day_of_week, start_time, end_time, room)
VALUES 
    ('00000000-0000-0000-0000-000000000501', '00000000-0000-0000-0000-000000000051', '00000000-0000-0000-0000-000000000201', 'A', 1, '10:00', '11:00', 'Room 402, Block C'),
    ('00000000-0000-0000-0000-000000000502', '00000000-0000-0000-0000-000000000053', '00000000-0000-0000-0000-000000000201', 'A', 1, '14:00', '16:00', 'Cloud Lab 2'),
    ('00000000-0000-0000-0000-000000000503', '00000000-0000-0000-0000-000000000051', '00000000-0000-0000-0000-000000000201', 'A', 3, '10:00', '11:00', 'Room 402, Block C'),
    ('00000000-0000-0000-0000-000000000504', '00000000-0000-0000-0000-000000000051', '00000000-0000-0000-0000-000000000201', 'A', 5, '11:15', '12:15', 'Room 402, Block C')
ON CONFLICT (id) DO NOTHING;

-- G. Companies & Placement Drives
INSERT INTO companies (id, name, website, industry, description)
VALUES 
    ('00000000-0000-0000-0000-000000000601', 'Google Cloud India', 'https://google.com', 'Product-Based', 'Global cloud computing & engineering leader'),
    ('00000000-0000-0000-0000-000000000602', 'Microsoft IDC', 'https://microsoft.com', 'Product-Based', 'Enterprise systems and cloud engineering'),
    ('00000000-0000-0000-0000-000000000603', 'Morgan Stanley', 'https://morganstanley.com', 'FinTech', 'Quantitative technology and investment banking systems'),
    ('00000000-0000-0000-0000-000000000604', 'TCS Digital', 'https://tcs.com', 'Service-Based', 'Next-gen enterprise software solutions')
ON CONFLICT (id) DO NOTHING;

INSERT INTO placements (id, company_id, role, package, location, work_mode, description, minimum_cgpa, application_deadline)
VALUES 
    ('00000000-0000-0000-0000-000000000701', '00000000-0000-0000-0000-000000000601', 'Cloud Software Engineer (MTS 1)', 18.50, 'Bengaluru / Hybrid', 'hybrid', 'Distributed systems design, Golang/C++ microservices development', 7.50, NOW() + INTERVAL '14 days'),
    ('00000000-0000-0000-0000-000000000702', '00000000-0000-0000-0000-000000000602', 'Software Development Engineer (Full-Time)', 21.50, 'Hyderabad', 'on_site', 'Azure core team hiring for large scale telemetry', 7.80, NOW() + INTERVAL '10 days'),
    ('00000000-0000-0000-0000-000000000703', '00000000-0000-0000-0000-000000000603', 'Quantitative Technology Analyst', 16.00, 'Mumbai', 'on_site', 'Algorithmic trading platforms and low latency systems', 8.00, NOW() + INTERVAL '20 days')
ON CONFLICT (id) DO NOTHING;

-- H. Campus Events
INSERT INTO events (id, title, description, category, venue, organizer, event_date, start_time, capacity)
VALUES 
    ('00000000-0000-0000-0000-000000000801', 'Annual Autonomous AI & Cloud Hackathon 2026', '48-hour continuous coding hackathon focused on autonomous LLM agent pipelines and cloud resilience.', 'hackathon', 'Main Campus Auditorium Block A', 'Department of Computer Science', CURRENT_DATE + INTERVAL '7 days', '09:00 AM', 250),
    ('00000000-0000-0000-0000-000000000802', 'National Research Symposium on Distributed Storage', 'Technical paper presentations, invited keynotes from ACM/IEEE distinguished speakers.', 'symposium', 'Conference Hall 3', 'Computer Science Research Cell', CURRENT_DATE + INTERVAL '14 days', '10:30 AM', 150)
ON CONFLICT (id) DO NOTHING;

-- I. Campus Circulars / Announcements
INSERT INTO announcements (id, title, content, category, priority, is_published, published_at)
VALUES 
    ('00000000-0000-0000-0000-000000000901', 'Mid-Term Examination Schedule & Hall Tickets Published', 'The official examination timetable for Semester 6 is now finalized. Hall tickets are accessible from the student portal.', 'academic', 'high', true, NOW()),
    ('00000000-0000-0000-0000-000000000902', 'Microsoft & Google Campus Recruitment Registration Open', 'All eligible Batch of 2026 students with CGPA >= 7.50 must complete their drive registration before Friday.', 'placement', 'urgent', true, NOW())
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 17. AUTOMATIC TIMESTAMP TRIGGER
-- ============================================================================

CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
DECLARE
    t text;
BEGIN
    FOR t IN 
        SELECT table_name 
        FROM information_schema.columns 
        WHERE column_name = 'updated_at' 
        AND table_schema = 'public'
    LOOP
        EXECUTE format('DROP TRIGGER IF EXISTS trg_update_timestamp ON %I', t);
        EXECUTE format('CREATE TRIGGER trg_update_timestamp BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION update_timestamp()', t);
    END LOOP;
END;
$$;
