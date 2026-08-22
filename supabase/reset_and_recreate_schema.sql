-- ============================================================================
-- CAMPUS AI — CLEAN RESET & REBUILD SCRIPT (DROP & RECREATE)
-- ============================================================================
-- WARNING: This script DROPS all existing Campus AI tables and recreates them
-- fresh with full schema, RLS policies, and seed demo data.
-- Use this if you want a clean, fresh setup in Supabase SQL Editor.
-- ============================================================================

-- 1. Drop existing tables if they exist (in reverse dependency order)
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS announcements CASCADE;
DROP TABLE IF EXISTS placement_applications CASCADE;
DROP TABLE IF EXISTS placements CASCADE;
DROP TABLE IF EXISTS companies CASCADE;
DROP TABLE IF EXISTS event_registrations CASCADE;
DROP TABLE IF EXISTS events CASCADE;
DROP TABLE IF EXISTS faculty_remarks CASCADE;
DROP TABLE IF EXISTS lesson_plans CASCADE;
DROP TABLE IF EXISTS study_materials CASCADE;
DROP TABLE IF EXISTS assessment_marks CASCADE;
DROP TABLE IF EXISTS assessments CASCADE;
DROP TABLE IF EXISTS assignment_submissions CASCADE;
DROP TABLE IF EXISTS assignments CASCADE;
DROP TABLE IF EXISTS attendance_records CASCADE;
DROP TABLE IF EXISTS attendance_sessions CASCADE;
DROP TABLE IF EXISTS timetable CASCADE;
DROP TABLE IF EXISTS faculty_subjects CASCADE;
DROP TABLE IF EXISTS subjects CASCADE;
DROP TABLE IF EXISTS faculty CASCADE;
DROP TABLE IF EXISTS students CASCADE;
DROP TABLE IF EXISTS sections CASCADE;
DROP TABLE IF EXISTS semesters CASCADE;
DROP TABLE IF EXISTS academic_years CASCADE;
DROP TABLE IF EXISTS courses CASCADE;
DROP TABLE IF EXISTS departments CASCADE;
DROP TABLE IF EXISTS profiles CASCADE;
DROP TYPE IF EXISTS user_role CASCADE;

-- 2. Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 3. Create Enum Type
CREATE TYPE user_role AS ENUM ('student', 'faculty', 'placement_officer', 'admin');

-- 4. Profiles
CREATE TABLE profiles (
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

-- 5. Departments
CREATE TABLE departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    code TEXT NOT NULL UNIQUE,
    description TEXT,
    hod_name TEXT,
    hod_id UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE profiles ADD CONSTRAINT fk_profiles_department FOREIGN KEY (department_id) REFERENCES departments(id) ON DELETE SET NULL;

-- 6. Courses
CREATE TABLE courses (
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

-- 7. Academic Years
CREATE TABLE academic_years (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    year_name TEXT NOT NULL UNIQUE,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_current BOOLEAN NOT NULL DEFAULT FALSE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'archived')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. Semesters
CREATE TABLE semesters (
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

-- 9. Sections
CREATE TABLE sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
    semester_id UUID NOT NULL REFERENCES semesters(id) ON DELETE CASCADE,
    department_id UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
    academic_year TEXT NOT NULL DEFAULT '2024-2025',
    max_capacity INTEGER NOT NULL DEFAULT 60,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(name, course_id, semester_id, academic_year)
);

-- 10. Students
CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
    student_id TEXT NOT NULL UNIQUE,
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

-- 11. Faculty
CREATE TABLE faculty (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID NOT NULL UNIQUE REFERENCES profiles(id) ON DELETE CASCADE,
    faculty_id TEXT NOT NULL UNIQUE,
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

-- 12. Subjects
CREATE TABLE subjects (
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

-- 13. Faculty Subjects
CREATE TABLE faculty_subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    faculty_id UUID NOT NULL REFERENCES faculty(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    section_id UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
    academic_year TEXT NOT NULL DEFAULT '2024-2025',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(faculty_id, subject_id, section_id, academic_year)
);

-- 14. Timetable
CREATE TABLE timetable (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    faculty_id UUID REFERENCES faculty(id) ON DELETE SET NULL,
    section TEXT NOT NULL DEFAULT 'A',
    day_of_week INTEGER NOT NULL CHECK (day_of_week BETWEEN 1 AND 7),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    room TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 15. Attendance
CREATE TABLE attendance_sessions (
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

CREATE TABLE attendance_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES attendance_sessions(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'present' CHECK (status IN ('present', 'absent', 'late', 'excused')),
    remarks TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(session_id, student_id)
);

-- 16. Assignments
CREATE TABLE assignments (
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

CREATE TABLE assignment_submissions (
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

-- 17. Assessments
CREATE TABLE assessments (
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

CREATE TABLE assessment_marks (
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

-- 18. Study Materials
CREATE TABLE study_materials (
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

-- 19. Lesson Plans
CREATE TABLE lesson_plans (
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

-- 20. Faculty Remarks
CREATE TABLE faculty_remarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    faculty_id UUID NOT NULL REFERENCES faculty(id) ON DELETE CASCADE,
    subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE,
    category TEXT NOT NULL DEFAULT 'academic' CHECK (category IN ('academic', 'attendance', 'discipline', 'performance', 'general')),
    remark TEXT NOT NULL,
    is_private BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 21. Events
CREATE TABLE events (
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

CREATE TABLE event_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'registered' CHECK (status IN ('registered', 'attended', 'cancelled')),
    registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(event_id, student_id)
);

-- 22. Companies & Placements
CREATE TABLE companies (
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

CREATE TABLE placements (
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

CREATE TABLE placement_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    placement_id UUID NOT NULL REFERENCES placements(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    resume_url TEXT,
    status TEXT NOT NULL DEFAULT 'applied' CHECK (status IN ('applied', 'shortlisted', 'interview_scheduled', 'selected', 'rejected')),
    applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(placement_id, student_id)
);

-- 23. Announcements, Notifications & Audit Logs
CREATE TABLE announcements (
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

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT NOT NULL DEFAULT 'info' CHECK (type IN ('info', 'warning', 'success', 'error', 'announcement', 'assignment', 'attendance', 'placement')),
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    action_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id TEXT,
    metadata JSONB DEFAULT '{}'::JSONB,
    ip_address TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 24. Enable RLS and Permissive Policies
DO $$
DECLARE
    tbl text;
    tables text[] := ARRAY[
        'profiles', 'departments', 'courses', 'academic_years', 'semesters',
        'sections', 'students', 'faculty', 'subjects', 'faculty_subjects',
        'timetable', 'attendance_sessions', 'attendance_records', 'assignments',
        'assignment_submissions', 'assessments', 'assessment_marks', 'study_materials',
        'lesson_plans', 'faculty_remarks', 'events', 'event_registrations',
        'companies', 'placements', 'placement_applications', 'announcements',
        'notifications', 'audit_logs'
    ];
BEGIN
    FOREACH tbl IN ARRAY tables
    LOOP
        EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY;', tbl);
        EXECUTE format('CREATE POLICY "allow_all_%s" ON %I FOR ALL USING (true) WITH CHECK (true);', tbl, tbl);
    END LOOP;
END $$;

-- 25. Seed Initial Demo Accounts
INSERT INTO departments (id, name, code, description, hod_name)
VALUES 
    ('00000000-0000-0000-0000-000000000001', 'Computer Science & Engineering', 'CSE', 'Department of Computer Science & AI', 'Dr. Ramesh Gupta'),
    ('00000000-0000-0000-0000-000000000002', 'Electronics & Communication Engineering', 'ECE', 'Department of ECE & VLSI', 'Dr. Neha Verma');

INSERT INTO courses (id, department_id, name, code, duration, duration_years, total_semesters)
VALUES 
    ('00000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-000000000001', 'B.Tech Computer Science & Engineering', 'BTECH-CSE', '4 Years', 4, 8),
    ('00000000-0000-0000-0000-000000000012', '00000000-0000-0000-0000-000000000002', 'B.Tech Electronics & Communication', 'BTECH-ECE', '4 Years', 4, 8);

INSERT INTO academic_years (id, year_name, start_date, end_date, is_current, status)
VALUES 
    ('00000000-0000-0000-0000-000000000021', '2024-2025', '2024-07-01', '2025-06-30', true, 'active');

INSERT INTO semesters (id, semester_number, name, year, status)
VALUES 
    ('00000000-0000-0000-0000-000000000031', 6, 'Semester 6', 3, 'active');

INSERT INTO sections (id, name, course_id, semester_id, department_id, academic_year)
VALUES 
    ('00000000-0000-0000-0000-000000000041', 'A', '00000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-000000000031', '00000000-0000-0000-0000-000000000001', '2024-2025');

INSERT INTO subjects (id, department_id, course_id, code, name, semester, credits, subject_type)
VALUES 
    ('00000000-0000-0000-0000-000000000051', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000011', 'CS601', 'Distributed Systems & Cloud Computing', 6, 4, 'theory'),
    ('00000000-0000-0000-0000-000000000052', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000011', 'CS602', 'Compiler Design & Theory of Computation', 6, 4, 'theory');

INSERT INTO profiles (id, email, full_name, role, phone)
VALUES 
    ('00000000-0000-0000-0000-000000000101', 'sujeet@campusai.demo', 'Sujeet Kumar', 'admin', '+91 98765 43212'),
    ('00000000-0000-0000-0000-000000000102', 'firdaus.faculty@campusai.demo', 'Prof. Firdaus', 'faculty', '+91 99000 11002'),
    ('00000000-0000-0000-0000-000000000103', 'firdaus.student@campusai.demo', 'Firdaus Khan', 'student', '+91 98765 43210'),
    ('00000000-0000-0000-0000-000000000104', 'arsh.placement@campusai.demo', 'Officer Arsh', 'placement_officer', '+91 98765 43213');

INSERT INTO faculty (id, profile_id, faculty_id, full_name, email, designation, specialization, department_id, office_room)
VALUES 
    ('00000000-0000-0000-0000-000000000201', '00000000-0000-0000-0000-000000000102', 'FAC-FIRD', 'Prof. Firdaus', 'firdaus.faculty@campusai.demo', 'Professor & Senior Researcher', 'Artificial Intelligence & Cloud Architecture', '00000000-0000-0000-0000-000000000001', 'Room 412, Block C');

INSERT INTO students (id, profile_id, student_id, full_name, email, department_id, course_id, current_semester, section, cgpa)
VALUES 
    ('00000000-0000-0000-0000-000000000301', '00000000-0000-0000-0000-000000000103', 'CS2022001', 'Firdaus Khan', 'firdaus.student@campusai.demo', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000011', 6, 'A', 8.92);

INSERT INTO timetable (id, subject_id, faculty_id, section, day_of_week, start_time, end_time, room)
VALUES 
    ('00000000-0000-0000-0000-000000000501', '00000000-0000-0000-0000-000000000051', '00000000-0000-0000-0000-000000000201', 'A', 1, '10:00', '11:00', 'Room 402, Block C');

INSERT INTO companies (id, name, website, industry, description)
VALUES 
    ('00000000-0000-0000-0000-000000000601', 'Google Cloud India', 'https://google.com', 'Product-Based', 'Global cloud computing leader'),
    ('00000000-0000-0000-0000-000000000602', 'Microsoft IDC', 'https://microsoft.com', 'Product-Based', 'Enterprise cloud engineering');

INSERT INTO placements (id, company_id, role, package, location, work_mode, description, minimum_cgpa, application_deadline)
VALUES 
    ('00000000-0000-0000-0000-000000000701', '00000000-0000-0000-0000-000000000601', 'Cloud Software Engineer (MTS 1)', 18.50, 'Bengaluru / Hybrid', 'hybrid', 'Distributed systems design, Golang microservices', 7.50, NOW() + INTERVAL '14 days');
