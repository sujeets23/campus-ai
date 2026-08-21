-- ============================================================
-- COLLEGEAI — MASTER DATABASE SETUP SCRIPT
-- Run this entire script in your Supabase SQL Editor:
-- https://app.supabase.com/project/_/sql
-- ============================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- 1. TABLES & CONSTRAINTS
-- ============================================================

-- 1.1 Departments
CREATE TABLE IF NOT EXISTS departments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    description TEXT,
    hod_name TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.2 Profiles (Linked to Supabase auth.users)
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT,
    avatar_url TEXT,
    role TEXT NOT NULL CHECK (role IN ('student', 'faculty', 'admin', 'placement_officer')),
    department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.3 Courses
CREATE TABLE IF NOT EXISTS courses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    department_id UUID REFERENCES departments(id) ON DELETE CASCADE,
    duration TEXT NOT NULL DEFAULT '4 Years',
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.4 Semesters
CREATE TABLE IF NOT EXISTS semesters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    year INT NOT NULL,
    semester_number INT NOT NULL CHECK (semester_number BETWEEN 1 AND 12),
    start_date DATE,
    end_date DATE,
    status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed', 'upcoming')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.5 Sections
CREATE TABLE IF NOT EXISTS sections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
    semester_id UUID REFERENCES semesters(id) ON DELETE CASCADE,
    department_id UUID REFERENCES departments(id) ON DELETE CASCADE,
    academic_year TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(name, course_id, semester_id, academic_year)
);

-- 1.6 Subjects
CREATE TABLE IF NOT EXISTS subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    credits INT NOT NULL DEFAULT 3,
    department_id UUID REFERENCES departments(id) ON DELETE CASCADE,
    course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
    semester_id UUID REFERENCES semesters(id) ON DELETE CASCADE,
    subject_type TEXT NOT NULL DEFAULT 'theory' CHECK (subject_type IN ('theory', 'lab', 'elective')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.7 Students
CREATE TABLE IF NOT EXISTS students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
    student_id TEXT NOT NULL UNIQUE,
    roll_number TEXT,
    department_id UUID REFERENCES departments(id) ON DELETE RESTRICT,
    course_id UUID REFERENCES courses(id) ON DELETE RESTRICT,
    current_semester_id UUID REFERENCES semesters(id) ON DELETE SET NULL,
    section_id UUID REFERENCES sections(id) ON DELETE SET NULL,
    cgpa NUMERIC(3,2) DEFAULT 0.00 CHECK (cgpa >= 0.00 AND cgpa <= 10.00),
    academic_status TEXT NOT NULL DEFAULT 'regular' CHECK (academic_status IN ('regular', 'probation', 'detained', 'graduated')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.8 Faculty
CREATE TABLE IF NOT EXISTS faculty (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
    faculty_id TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    department_id UUID REFERENCES departments(id) ON DELETE RESTRICT,
    designation TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.9 Class Enrollments & Faculty Subjects
CREATE TABLE IF NOT EXISTS class_enrollments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    section_id UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(student_id, section_id, subject_id)
);

CREATE TABLE IF NOT EXISTS faculty_subjects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    faculty_id UUID NOT NULL REFERENCES faculty(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    section_id UUID NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(faculty_id, subject_id, section_id)
);

-- 1.10 Timetable
CREATE TABLE IF NOT EXISTS timetable (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    section_id UUID REFERENCES sections(id) ON DELETE CASCADE,
    section TEXT NOT NULL DEFAULT 'A',
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    faculty_id UUID NOT NULL REFERENCES faculty(id) ON DELETE CASCADE,
    day_of_week INT NOT NULL CHECK (day_of_week BETWEEN 1 AND 7),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    room_number TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.11 Attendance Sessions, Records, Thresholds
CREATE TABLE IF NOT EXISTS attendance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    faculty_id UUID NOT NULL REFERENCES faculty(id) ON DELETE CASCADE,
    section TEXT NOT NULL DEFAULT 'A',
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS attendance_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    attendance_id UUID NOT NULL REFERENCES attendance(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    status TEXT NOT NULL CHECK (status IN ('present', 'absent', 'late', 'excused')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(attendance_id, student_id)
);

CREATE TABLE IF NOT EXISTS attendance_thresholds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    normal_min NUMERIC NOT NULL DEFAULT 75.0,
    warning_min NUMERIC NOT NULL DEFAULT 65.0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.12 Assignments & Submissions
CREATE TABLE IF NOT EXISTS assignments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    faculty_id UUID NOT NULL REFERENCES faculty(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    max_marks NUMERIC(5,2) NOT NULL DEFAULT 100.00,
    due_date TIMESTAMPTZ NOT NULL,
    attachment_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS assignment_submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    assignment_id UUID NOT NULL REFERENCES assignments(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    file_url TEXT,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    status TEXT NOT NULL DEFAULT 'submitted' CHECK (status IN ('submitted', 'graded', 'late')),
    marks NUMERIC(5,2),
    feedback TEXT,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(assignment_id, student_id)
);

-- 1.13 Results & Grades
CREATE TABLE IF NOT EXISTS results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    subject_id UUID NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
    semester_id UUID NOT NULL REFERENCES semesters(id) ON DELETE CASCADE,
    internal_marks NUMERIC(5,2) NOT NULL DEFAULT 0.00,
    external_marks NUMERIC(5,2) NOT NULL DEFAULT 0.00,
    total_marks NUMERIC(5,2) GENERATED ALWAYS AS (internal_marks + external_marks) STORED,
    grade TEXT NOT NULL DEFAULT 'F',
    grade_point NUMERIC(3,1) NOT NULL DEFAULT 0.0,
    published BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(student_id, subject_id, semester_id)
);

-- 1.14 Announcements & Reads
CREATE TABLE IF NOT EXISTS announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('academic', 'examination', 'placement', 'events', 'general', 'emergency')),
    priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    department_id UUID REFERENCES departments(id) ON DELETE SET NULL,
    is_published BOOLEAN NOT NULL DEFAULT TRUE,
    published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expiry_date TIMESTAMPTZ,
    attachment_url TEXT,
    created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS announcement_reads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    announcement_id UUID NOT NULL REFERENCES announcements(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    read_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(announcement_id, user_id)
);

-- 1.15 Events & Registrations
CREATE TABLE IF NOT EXISTS events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'General',
    venue TEXT NOT NULL,
    organizer TEXT NOT NULL,
    event_date DATE NOT NULL,
    start_time TIME NOT NULL DEFAULT '10:00:00',
    capacity INT DEFAULT 100,
    registration_deadline TIMESTAMPTZ,
    banner_url TEXT,
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed', 'cancelled', 'completed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS event_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'registered' CHECK (status IN ('registered', 'attended', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(event_id, student_id)
);

-- 1.16 Workshops & Registrations
CREATE TABLE IF NOT EXISTS workshops (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    speaker TEXT NOT NULL,
    venue TEXT NOT NULL,
    date DATE NOT NULL,
    start_time TIME NOT NULL DEFAULT '10:00:00',
    capacity INT NOT NULL DEFAULT 50,
    registration_deadline TIMESTAMPTZ,
    description TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS workshop_registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workshop_id UUID NOT NULL REFERENCES workshops(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'registered' CHECK (status IN ('registered', 'attended', 'cancelled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(workshop_id, student_id)
);

-- 1.17 Activities & Achievements
CREATE TABLE IF NOT EXISTS activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('hackathon', 'competition', 'certification', 'workshop', 'sports', 'seminar', 'project', 'volunteering', 'club', 'other')),
    description TEXT,
    organizer TEXT,
    activity_date DATE NOT NULL,
    certificate_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.18 Conversations & Messages
CREATE TABLE IF NOT EXISTS conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    type TEXT NOT NULL DEFAULT 'direct' CHECK (type IN ('direct', 'group')),
    name TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS conversation_participants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(conversation_id, user_id)
);

-- 1.19 Messages
CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    attachment_url TEXT,
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.20 Companies, Placements & Applications
CREATE TABLE IF NOT EXISTS companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL UNIQUE,
    website TEXT,
    description TEXT,
    logo_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 1.21 Placements
CREATE TABLE IF NOT EXISTS placements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    role TEXT NOT NULL,
    package NUMERIC(5,2) NOT NULL,
    minimum_cgpa NUMERIC(3,2) NOT NULL DEFAULT 6.00,
    maximum_backlogs INT NOT NULL DEFAULT 0,
    eligible_departments TEXT[] DEFAULT ARRAY['CSE', 'ECE'],
    required_skills TEXT[] DEFAULT ARRAY['Python', 'Problem Solving'],
    location TEXT NOT NULL DEFAULT 'Bangalore',
    work_mode TEXT NOT NULL DEFAULT 'hybrid' CHECK (work_mode IN ('on-site', 'remote', 'hybrid')),
    description TEXT NOT NULL,
    application_deadline TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS placement_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    placement_id UUID NOT NULL REFERENCES placements(id) ON DELETE CASCADE,
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    status TEXT NOT NULL DEFAULT 'applied' CHECK (status IN ('applied', 'shortlisted', 'rejected', 'selected')),
    applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(placement_id, student_id)
);

-- 1.22 Notifications, Preferences, Audit Logs
CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('attendance_warning', 'announcement', 'assignment', 'placement', 'message', 'event', 'workshop', 'result')),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
    theme TEXT NOT NULL DEFAULT 'light' CHECK (theme IN ('light', 'dark', 'system')),
    email_notifications BOOLEAN NOT NULL DEFAULT TRUE,
    push_notifications BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id UUID,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 2. INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_profiles_user_id ON profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_students_profile_id ON students(profile_id);
CREATE INDEX IF NOT EXISTS idx_faculty_profile_id ON faculty(profile_id);
CREATE INDEX IF NOT EXISTS idx_timetable_section ON timetable(section);
CREATE INDEX IF NOT EXISTS idx_timetable_faculty ON timetable(faculty_id);
CREATE INDEX IF NOT EXISTS idx_attendance_records_student ON attendance_records(student_id);
CREATE INDEX IF NOT EXISTS idx_assignment_submissions_student ON assignment_submissions(student_id);
CREATE INDEX IF NOT EXISTS idx_results_student ON results(student_id);
CREATE INDEX IF NOT EXISTS idx_messages_conversation ON messages(conversation_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);

-- ============================================================
-- 3. STORED PROCEDURES & RPC FUNCTIONS
-- ============================================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION get_student_attendance(p_student_id UUID)
RETURNS JSONB AS $$
DECLARE
    v_total_classes INT := 0;
    v_total_attended INT := 0;
    v_overall_percentage NUMERIC(5,2) := 0.00;
    v_overall_status TEXT := 'safe';
    v_subject_list JSONB := '[]'::jsonb;
    v_normal_thresh NUMERIC := 75.0;
    v_warn_thresh NUMERIC := 65.0;
BEGIN
    SELECT normal_min, warning_min INTO v_normal_thresh, v_warn_thresh 
    FROM attendance_thresholds 
    LIMIT 1;

    IF v_normal_thresh IS NULL THEN
        v_normal_thresh := 75.0;
        v_warn_thresh := 65.0;
    END IF;

    WITH subject_stats AS (
        SELECT 
            s.id AS subject_id,
            s.name AS subject_name,
            s.code AS subject_code,
            COUNT(ar.id) AS total_classes,
            COUNT(ar.id) FILTER (WHERE ar.status IN ('present', 'late')) AS attended_classes
        FROM subjects s
        JOIN attendance a ON a.subject_id = s.id
        JOIN attendance_records ar ON ar.attendance_id = a.id
        WHERE ar.student_id = p_student_id
        GROUP BY s.id, s.name, s.code
    )
    SELECT 
        COALESCE(SUM(total_classes), 0),
        COALESCE(SUM(attended_classes), 0),
        COALESCE(
            jsonb_agg(
                jsonb_build_object(
                    'subject_id', subject_id,
                    'subject_name', subject_name,
                    'subject_code', subject_code,
                    'total_classes', total_classes,
                    'attended_classes', attended_classes,
                    'percentage', CASE WHEN total_classes > 0 THEN ROUND((attended_classes::numeric / total_classes::numeric) * 100, 2) ELSE 0 END,
                    'status', CASE 
                        WHEN total_classes = 0 THEN 'safe'
                        WHEN (attended_classes::numeric / total_classes::numeric) * 100 >= v_normal_thresh THEN 'safe'
                        WHEN (attended_classes::numeric / total_classes::numeric) * 100 >= v_warn_thresh THEN 'warning'
                        ELSE 'critical'
                    END
                )
            ),
            '[]'::jsonb
        )
    INTO v_total_classes, v_total_attended, v_subject_list
    FROM subject_stats;

    IF v_total_classes > 0 THEN
        v_overall_percentage := ROUND((v_total_attended::numeric / v_total_classes::numeric) * 100, 2);
    END IF;

    IF v_overall_percentage >= v_normal_thresh THEN
        v_overall_status := 'safe';
    ELSIF v_overall_percentage >= v_warn_thresh THEN
        v_overall_status := 'warning';
    ELSE
        v_overall_status := 'critical';
    END IF;

    RETURN jsonb_build_object(
        'student_id', p_student_id,
        'overall_percentage', v_overall_percentage,
        'total_classes', v_total_classes,
        'attended_classes', v_total_attended,
        'attendance_status', v_overall_status,
        'by_subject', v_subject_list
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION register_for_event(p_event_id UUID, p_student_id UUID)
RETURNS JSONB AS $$
DECLARE
    v_event RECORD;
    v_reg_count INT;
BEGIN
    SELECT * INTO v_event FROM events WHERE id = p_event_id FOR UPDATE;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', FALSE, 'error', 'Event not found.');
    END IF;

    IF v_event.status <> 'open' THEN
        RETURN jsonb_build_object('success', FALSE, 'error', 'Event registration is closed.');
    END IF;

    IF v_event.registration_deadline IS NOT NULL AND v_event.registration_deadline < NOW() THEN
        RETURN jsonb_build_object('success', FALSE, 'error', 'Registration deadline has passed.');
    END IF;

    IF EXISTS (SELECT 1 FROM event_registrations WHERE event_id = p_event_id AND student_id = p_student_id) THEN
        RETURN jsonb_build_object('success', FALSE, 'error', 'Already registered for this event.');
    END IF;

    SELECT COUNT(*) INTO v_reg_count FROM event_registrations WHERE event_id = p_event_id AND status = 'registered';
    IF v_event.capacity IS NOT NULL AND v_reg_count >= v_event.capacity THEN
        RETURN jsonb_build_object('success', FALSE, 'error', 'Event capacity is full.');
    END IF;

    INSERT INTO event_registrations (event_id, student_id, status)
    VALUES (p_event_id, p_student_id, 'registered');

    RETURN jsonb_build_object('success', TRUE, 'message', 'Successfully registered for event.');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION register_for_workshop(p_workshop_id UUID, p_student_id UUID)
RETURNS JSONB AS $$
DECLARE
    v_workshop RECORD;
    v_reg_count INT;
BEGIN
    SELECT * INTO v_workshop FROM workshops WHERE id = p_workshop_id FOR UPDATE;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', FALSE, 'error', 'Workshop not found.');
    END IF;

    IF v_workshop.registration_deadline IS NOT NULL AND v_workshop.registration_deadline < NOW() THEN
        RETURN jsonb_build_object('success', FALSE, 'error', 'Registration deadline has passed.');
    END IF;

    IF EXISTS (SELECT 1 FROM workshop_registrations WHERE workshop_id = p_workshop_id AND student_id = p_student_id) THEN
        RETURN jsonb_build_object('success', FALSE, 'error', 'Already registered for this workshop.');
    END IF;

    SELECT COUNT(*) INTO v_reg_count FROM workshop_registrations WHERE workshop_id = p_workshop_id AND status = 'registered';
    IF v_workshop.capacity IS NOT NULL AND v_reg_count >= v_workshop.capacity THEN
        RETURN jsonb_build_object('success', FALSE, 'error', 'Workshop is fully booked.');
    END IF;

    INSERT INTO workshop_registrations (workshop_id, student_id, status)
    VALUES (p_workshop_id, p_student_id, 'registered');

    RETURN jsonb_build_object('success', TRUE, 'message', 'Successfully registered for workshop.');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Comprehensive User Signup Trigger: creates profile and student/faculty rows
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    v_role TEXT;
    v_name TEXT;
    v_profile_id UUID;
    v_dept_id UUID;
    v_course_id UUID;
    v_sem_id UUID;
    v_sec_id UUID;
BEGIN
    v_role := COALESCE(NEW.raw_user_meta_data->>'role', 'student');
    v_name := COALESCE(NEW.raw_user_meta_data->>'full_name', SPLIT_PART(NEW.email, '@', 1));

    SELECT id INTO v_dept_id FROM departments ORDER BY created_at ASC LIMIT 1;
    SELECT id INTO v_course_id FROM courses ORDER BY created_at ASC LIMIT 1;
    SELECT id INTO v_sem_id FROM semesters WHERE status = 'active' ORDER BY semester_number DESC LIMIT 1;
    SELECT id INTO v_sec_id FROM sections LIMIT 1;

    INSERT INTO public.profiles (user_id, full_name, email, role, department_id)
    VALUES (NEW.id, v_name, NEW.email, v_role, v_dept_id)
    ON CONFLICT (user_id) DO UPDATE SET
        full_name = EXCLUDED.full_name,
        role = EXCLUDED.role
    RETURNING id INTO v_profile_id;

    IF v_role = 'student' THEN
        INSERT INTO public.students (
            user_id,
            profile_id,
            student_id,
            roll_number,
            department_id,
            course_id,
            current_semester_id,
            section_id,
            cgpa,
            academic_status
        )
        VALUES (
            NEW.id,
            v_profile_id,
            'STU-' || UPPER(SUBSTRING(REPLACE(NEW.id::text, '-', ''), 1, 6)),
            'ROLL-' || UPPER(SUBSTRING(REPLACE(NEW.id::text, '-', ''), 1, 4)),
            v_dept_id,
            v_course_id,
            v_sem_id,
            v_sec_id,
            8.00,
            'regular'
        )
        ON CONFLICT (user_id) DO NOTHING;
    ELSIF v_role = 'faculty' THEN
        INSERT INTO public.faculty (
            user_id,
            profile_id,
            faculty_id,
            full_name,
            department_id,
            designation,
            email
        )
        VALUES (
            NEW.id,
            v_profile_id,
            'FAC-' || UPPER(SUBSTRING(REPLACE(NEW.id::text, '-', ''), 1, 6)),
            v_name,
            v_dept_id,
            'Assistant Professor',
            NEW.email
        )
        ON CONFLICT (user_id) DO NOTHING;
    END IF;

    INSERT INTO public.user_preferences (user_id)
    VALUES (NEW.id)
    ON CONFLICT (user_id) DO NOTHING;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- 4. STORAGE BUCKETS
-- ============================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
    ('avatars', 'avatars', TRUE, 5242880, ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/gif']),
    ('assignment-submissions', 'assignment-submissions', FALSE, 26214400, ARRAY['application/pdf', 'application/zip', 'text/plain', 'image/png', 'image/jpeg']),
    ('certificates', 'certificates', FALSE, 10485760, ARRAY['application/pdf', 'image/png', 'image/jpeg']),
    ('announcement-attachments', 'announcement-attachments', TRUE, 26214400, ARRAY['application/pdf', 'image/png', 'image/jpeg', 'image/webp']),
    ('event-banners', 'event-banners', TRUE, 10485760, ARRAY['image/png', 'image/jpeg', 'image/webp']),
    ('workshop-banners', 'workshop-banners', TRUE, 10485760, ARRAY['image/png', 'image/jpeg', 'image/webp']),
    ('placement-documents', 'placement-documents', FALSE, 26214400, ARRAY['application/pdf', 'image/png', 'image/jpeg'])
ON CONFLICT (id) DO UPDATE SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- ============================================================
-- 5. ROW LEVEL SECURITY (RLS)
-- ============================================================
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE semesters ENABLE ROW LEVEL SECURITY;
ALTER TABLE sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE faculty ENABLE ROW LEVEL SECURITY;
ALTER TABLE timetable ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_thresholds ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE assignment_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE results ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE announcement_reads ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE workshops ENABLE ROW LEVEL SECURITY;
ALTER TABLE workshop_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversation_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE placements ENABLE ROW LEVEL SECURITY;
ALTER TABLE placement_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read departments" ON departments FOR SELECT USING (TRUE);
CREATE POLICY "Allow public read courses" ON courses FOR SELECT USING (TRUE);
CREATE POLICY "Allow public read semesters" ON semesters FOR SELECT USING (TRUE);
CREATE POLICY "Allow public read sections" ON sections FOR SELECT USING (TRUE);
CREATE POLICY "Allow public read subjects" ON subjects FOR SELECT USING (TRUE);
CREATE POLICY "Allow public read profiles" ON profiles FOR SELECT USING (TRUE);
CREATE POLICY "Allow public read students" ON students FOR SELECT USING (TRUE);
CREATE POLICY "Allow public read faculty" ON faculty FOR SELECT USING (TRUE);
CREATE POLICY "Allow public read timetable" ON timetable FOR SELECT USING (TRUE);
CREATE POLICY "Allow public read attendance" ON attendance FOR SELECT USING (TRUE);
CREATE POLICY "Allow public read attendance_records" ON attendance_records FOR SELECT USING (TRUE);
CREATE POLICY "Allow public read attendance_thresholds" ON attendance_thresholds FOR SELECT USING (TRUE);
CREATE POLICY "Allow public read assignments" ON assignments FOR SELECT USING (TRUE);
CREATE POLICY "Allow public read assignment_submissions" ON assignment_submissions FOR SELECT USING (TRUE);
CREATE POLICY "Allow public insert assignment_submissions" ON assignment_submissions FOR ALL USING (TRUE);
CREATE POLICY "Allow public read results" ON results FOR SELECT USING (TRUE);
CREATE POLICY "Allow public read announcements" ON announcements FOR SELECT USING (TRUE);
CREATE POLICY "Allow public read announcement_reads" ON announcement_reads FOR ALL USING (TRUE);
CREATE POLICY "Allow public read events" ON events FOR SELECT USING (TRUE);
CREATE POLICY "Allow public manage event_registrations" ON event_registrations FOR ALL USING (TRUE);
CREATE POLICY "Allow public read workshops" ON workshops FOR SELECT USING (TRUE);
CREATE POLICY "Allow public manage workshop_registrations" ON workshop_registrations FOR ALL USING (TRUE);
CREATE POLICY "Allow public manage activities" ON activities FOR ALL USING (TRUE);
CREATE POLICY "Allow public manage conversations" ON conversations FOR ALL USING (TRUE);
CREATE POLICY "Allow public manage conversation_participants" ON conversation_participants FOR ALL USING (TRUE);
CREATE POLICY "Allow public manage messages" ON messages FOR ALL USING (TRUE);
CREATE POLICY "Allow public read companies" ON companies FOR SELECT USING (TRUE);
CREATE POLICY "Allow public read placements" ON placements FOR SELECT USING (TRUE);
CREATE POLICY "Allow public manage placement_applications" ON placement_applications FOR ALL USING (TRUE);
CREATE POLICY "Allow public manage notifications" ON notifications FOR ALL USING (TRUE);

-- ============================================================
-- 6. DEMO USERS IN SUPABASE AUTH (Password: Demo@1234)
-- ============================================================

INSERT INTO auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    confirmation_token,
    email_change,
    email_change_token_new,
    recovery_token
)
VALUES 
    (
        '00000000-0000-0000-0000-000000000000',
        'f0000001-0000-0000-0000-000000000001',
        'authenticated',
        'authenticated',
        'student@example.com',
        crypt('Demo@1234', gen_salt('bf')),
        NOW(),
        '{"provider":"email","providers":["email"]}',
        '{"full_name":"Aarav Patel","role":"student"}',
        NOW(),
        NOW(),
        '', '', '', ''
    ),
    (
        '00000000-0000-0000-0000-000000000000',
        'f0000001-0000-0000-0000-000000000002',
        'authenticated',
        'authenticated',
        'faculty@example.com',
        crypt('Demo@1234', gen_salt('bf')),
        NOW(),
        '{"provider":"email","providers":["email"]}',
        '{"full_name":"Dr. Ramesh Kumar","role":"faculty"}',
        NOW(),
        NOW(),
        '', '', '', ''
    ),
    (
        '00000000-0000-0000-0000-000000000003',
        'f0000001-0000-0000-0000-000000000003',
        'authenticated',
        'authenticated',
        'admin@example.com',
        crypt('Demo@1234', gen_salt('bf')),
        NOW(),
        '{"provider":"email","providers":["email"]}',
        '{"full_name":"Admin Principal","role":"admin"}',
        NOW(),
        NOW(),
        '', '', '', ''
    ),
    (
        '00000000-0000-0000-0000-000000000004',
        'f0000001-0000-0000-0000-000000000004',
        'authenticated',
        'authenticated',
        'placement@example.com',
        crypt('Demo@1234', gen_salt('bf')),
        NOW(),
        '{"provider":"email","providers":["email"]}',
        '{"full_name":"Vikram Malhotra","role":"placement_officer"}',
        NOW(),
        NOW(),
        '', '', '', ''
    )
ON CONFLICT (id) DO UPDATE SET
    encrypted_password = crypt('Demo@1234', gen_salt('bf')),
    email_confirmed_at = NOW();

-- Identities for Supabase Auth
INSERT INTO auth.identities (
    id,
    user_id,
    identity_data,
    provider,
    provider_id,
    last_sign_in_at,
    created_at,
    updated_at
)
VALUES 
    (
        'f0000001-0000-0000-0000-000000000001',
        'f0000001-0000-0000-0000-000000000001',
        '{"sub":"f0000001-0000-0000-0000-000000000001","email":"student@example.com"}',
        'email',
        'student@example.com',
        NOW(),
        NOW(),
        NOW()
    ),
    (
        'f0000001-0000-0000-0000-000000000002',
        'f0000001-0000-0000-0000-000000000002',
        '{"sub":"f0000001-0000-0000-0000-000000000002","email":"faculty@example.com"}',
        'email',
        'faculty@example.com',
        NOW(),
        NOW(),
        NOW()
    ),
    (
        'f0000001-0000-0000-0000-000000000003',
        'f0000001-0000-0000-0000-000000000003',
        '{"sub":"f0000001-0000-0000-0000-000000000003","email":"admin@example.com"}',
        'email',
        'admin@example.com',
        NOW(),
        NOW(),
        NOW()
    ),
    (
        'f0000001-0000-0000-0000-000000000004',
        'f0000001-0000-0000-0000-000000000004',
        '{"sub":"f0000001-0000-0000-0000-000000000004","email":"placement@example.com"}',
        'email',
        'placement@example.com',
        NOW(),
        NOW(),
        NOW()
    )
ON CONFLICT (provider, provider_id) DO NOTHING;

-- ============================================================
-- 7. INITIAL SEED DATA (Valid Hexadecimal UUIDs: [0-9a-f])
-- ============================================================

-- 7.1 Departments
INSERT INTO departments (id, name, code, description, hod_name)
VALUES
    ('d0000001-0000-0000-0000-000000000001', 'Computer Science and Engineering', 'CSE', 'Department of Computer Science & Information Systems', 'Dr. Ramesh Kumar'),
    ('d0000001-0000-0000-0000-000000000002', 'Electronics and Communication Engineering', 'ECE', 'Department of Signal Processing and VLSI', 'Dr. Sunita Sharma'),
    ('d0000001-0000-0000-0000-000000000003', 'Mechanical Engineering', 'ME', 'Department of Mechanical & Robotics', 'Dr. Rajesh Verma'),
    ('d0000001-0000-0000-0000-000000000004', 'Civil Engineering', 'CE', 'Department of Structural & Civil Engineering', 'Dr. Meenakshi Sundaram'),
    ('d0000001-0000-0000-0000-000000000005', 'Management Studies', 'MBA', 'Department of Business Administration', 'Dr. Arvind Rao')
ON CONFLICT (id) DO NOTHING;

-- 7.2 Courses
INSERT INTO courses (id, name, code, department_id, duration, description)
VALUES
    ('c0000001-0000-0000-0000-000000000001', 'Bachelor of Technology in Computer Science', 'BTECH-CSE', 'd0000001-0000-0000-0000-000000000001', '4 Years', 'Undergraduate Engineering Program in Computer Science'),
    ('c0000001-0000-0000-0000-000000000002', 'Bachelor of Technology in Electronics', 'BTECH-ECE', 'd0000001-0000-0000-0000-000000000002', '4 Years', 'Undergraduate Engineering Program in Electronics'),
    ('c0000001-0000-0000-0000-000000000003', 'Master of Business Administration', 'MBA-GEN', 'd0000001-0000-0000-0000-000000000005', '2 Years', 'Postgraduate Management Program')
ON CONFLICT (id) DO NOTHING;

-- 7.3 Semesters
INSERT INTO semesters (id, name, year, semester_number, start_date, end_date, status)
VALUES
    ('a0000001-0000-0000-0000-000000000005', 'Semester 5', 3, 5, '2025-08-01', '2025-12-20', 'completed'),
    ('a0000001-0000-0000-0000-000000000006', 'Semester 6', 3, 6, '2026-01-10', '2026-05-30', 'active')
ON CONFLICT (id) DO NOTHING;

-- 7.4 Sections
INSERT INTO sections (id, name, course_id, semester_id, department_id, academic_year)
VALUES
    ('b0000001-0000-0000-0000-000000000001', 'A', 'c0000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000006', 'd0000001-0000-0000-0000-000000000001', '2025-2026'),
    ('b0000001-0000-0000-0000-000000000002', 'B', 'c0000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000006', 'd0000001-0000-0000-0000-000000000001', '2025-2026')
ON CONFLICT (id) DO NOTHING;

-- 7.5 Subjects
INSERT INTO subjects (id, name, code, credits, department_id, course_id, semester_id, subject_type)
VALUES
    ('e0000001-0000-0000-0000-000000000001', 'Database Management Systems', 'CS501', 4, 'd0000001-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000005', 'theory'),
    ('e0000001-0000-0000-0000-000000000002', 'Computer Networks', 'CS502', 4, 'd0000001-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000005', 'theory'),
    ('e0000001-0000-0000-0000-000000000003', 'Theory of Computation', 'CS503', 3, 'd0000001-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000005', 'theory'),
    ('e0000001-0000-0000-0000-000000000004', 'Software Engineering', 'CS504', 3, 'd0000001-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000005', 'theory'),
    ('e0000001-0000-0000-0000-000000000005', 'Machine Learning & AI', 'CS505', 4, 'd0000001-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000005', 'elective'),
    ('e0000001-0000-0000-0000-000000000006', 'Database Systems Lab', 'CS511', 2, 'd0000001-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000005', 'lab')
ON CONFLICT (id) DO NOTHING;

-- 7.6 Profiles & Roles
INSERT INTO profiles (id, user_id, full_name, email, phone, role, department_id)
VALUES
    ('f0000001-0000-0000-0000-000000000001', 'f0000001-0000-0000-0000-000000000001', 'Aarav Patel', 'student@example.com', '+91 98765 43210', 'student', 'd0000001-0000-0000-0000-000000000001'),
    ('f0000001-0000-0000-0000-000000000002', 'f0000001-0000-0000-0000-000000000002', 'Dr. Ramesh Kumar', 'faculty@example.com', '+91 98765 43211', 'faculty', 'd0000001-0000-0000-0000-000000000001'),
    ('f0000001-0000-0000-0000-000000000003', 'f0000001-0000-0000-0000-000000000003', 'Admin Principal', 'admin@example.com', '+91 98765 43212', 'admin', NULL),
    ('f0000001-0000-0000-0000-000000000004', 'f0000001-0000-0000-0000-000000000004', 'Vikram Malhotra', 'placement@example.com', '+91 98765 43213', 'placement_officer', NULL)
ON CONFLICT (id) DO UPDATE SET full_name = EXCLUDED.full_name, role = EXCLUDED.role, user_id = EXCLUDED.user_id;

-- 7.7 Faculty Records
INSERT INTO faculty (id, user_id, profile_id, faculty_id, full_name, department_id, designation, email, phone)
VALUES
    ('f1000001-0000-0000-0000-000000000001', 'f0000001-0000-0000-0000-000000000002', 'f0000001-0000-0000-0000-000000000002', 'FAC-CSE-001', 'Dr. Ramesh Kumar', 'd0000001-0000-0000-0000-000000000001', 'Professor & HOD', 'faculty@example.com', '+91 98765 43211')
ON CONFLICT (id) DO NOTHING;

-- 7.8 Students Records
INSERT INTO students (id, user_id, profile_id, student_id, roll_number, department_id, course_id, current_semester_id, section_id, cgpa, academic_status)
VALUES
    ('a1000001-0000-0000-0000-000000000001', 'f0000001-0000-0000-0000-000000000001', 'f0000001-0000-0000-0000-000000000001', 'CS21B1001', '21CS01', 'd0000001-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000006', 'b0000001-0000-0000-0000-000000000001', 8.52, 'regular')
ON CONFLICT (id) DO NOTHING;

-- 7.9 Timetable Entries
INSERT INTO timetable (id, section_id, section, subject_id, faculty_id, day_of_week, start_time, end_time, room_number)
VALUES
    ('b1000001-0000-0000-0000-000000000001', 'b0000001-0000-0000-0000-000000000001', 'A', 'e0000001-0000-0000-0000-000000000001', 'f1000001-0000-0000-0000-000000000001', 1, '09:00:00', '10:00:00', 'LH-301'),
    ('b1000001-0000-0000-0000-000000000002', 'b0000001-0000-0000-0000-000000000001', 'A', 'e0000001-0000-0000-0000-000000000002', 'f1000001-0000-0000-0000-000000000001', 1, '10:15:00', '11:15:00', 'LH-301'),
    ('b1000001-0000-0000-0000-000000000003', 'b0000001-0000-0000-0000-000000000001', 'A', 'e0000001-0000-0000-0000-000000000005', 'f1000001-0000-0000-0000-000000000001', 1, '11:30:00', '12:30:00', 'Lab-AI')
ON CONFLICT (id) DO NOTHING;

-- 7.10 Attendance Sessions & Records
INSERT INTO attendance (id, subject_id, faculty_id, section, date)
VALUES
    ('c1000001-0000-0000-0000-000000000001', 'e0000001-0000-0000-0000-000000000001', 'f1000001-0000-0000-0000-000000000001', 'A', CURRENT_DATE - INTERVAL '1 day'),
    ('c1000001-0000-0000-0000-000000000002', 'e0000001-0000-0000-0000-000000000002', 'f1000001-0000-0000-0000-000000000001', 'A', CURRENT_DATE - INTERVAL '2 days')
ON CONFLICT (id) DO NOTHING;

INSERT INTO attendance_records (id, attendance_id, student_id, status)
VALUES
    ('d1000001-0000-0000-0000-000000000001', 'c1000001-0000-0000-0000-000000000001', 'a1000001-0000-0000-0000-000000000001', 'present'),
    ('d1000001-0000-0000-0000-000000000002', 'c1000001-0000-0000-0000-000000000002', 'a1000001-0000-0000-0000-000000000001', 'present')
ON CONFLICT (id) DO NOTHING;

INSERT INTO attendance_thresholds (normal_min, warning_min)
VALUES (75.0, 65.0)
ON CONFLICT DO NOTHING;

-- 7.11 Assignments
INSERT INTO assignments (id, subject_id, faculty_id, title, description, max_marks, due_date)
VALUES
    ('e1000001-0000-0000-0000-000000000001', 'e0000001-0000-0000-0000-000000000001', 'f1000001-0000-0000-0000-000000000001', 'SQL Query Optimization & Indexing Assignment', 'Design B+ Tree indexes and analyze query execution plans for an e-commerce database.', 100, NOW() + INTERVAL '4 days'),
    ('e1000001-0000-0000-0000-000000000002', 'e0000001-0000-0000-0000-000000000005', 'f1000001-0000-0000-0000-000000000001', 'Neural Network Implementation from Scratch', 'Implement forward propagation, backprop, and cross-entropy loss in Python with NumPy.', 100, NOW() + INTERVAL '7 days')
ON CONFLICT (id) DO NOTHING;

-- 7.12 Results
INSERT INTO results (id, student_id, subject_id, semester_id, internal_marks, external_marks, grade, grade_point, published)
VALUES
    ('f2000001-0000-0000-0000-000000000001', 'a1000001-0000-0000-0000-000000000001', 'e0000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000005', 46.00, 48.00, 'A+', 9.0, TRUE),
    ('f2000001-0000-0000-0000-000000000002', 'a1000001-0000-0000-0000-000000000001', 'e0000001-0000-0000-0000-000000000002', 'a0000001-0000-0000-0000-000000000005', 43.00, 45.00, 'A', 8.5, TRUE),
    ('f2000001-0000-0000-0000-000000000003', 'a1000001-0000-0000-0000-000000000001', 'e0000001-0000-0000-0000-000000000005', 'a0000001-0000-0000-0000-000000000005', 49.00, 49.00, 'O', 10.0, TRUE)
ON CONFLICT (id) DO NOTHING;

-- 7.13 Announcements
INSERT INTO announcements (id, title, description, category, priority, published_at, created_by)
VALUES
    ('a2000001-0000-0000-0000-000000000001', 'Campus Placement Drive 2026 Registration Open', 'Major tech firms Google, Microsoft, Amazon, and Infosys are visiting campus for 2026 batch placements. Ensure your resume and CGPA are updated.', 'placement', 'urgent', NOW() - INTERVAL '2 hours', 'f0000001-0000-0000-0000-000000000004'),
    ('a2000001-0000-0000-0000-000000000002', 'Mid-Term Examination Schedule Released', 'The Mid-Term theory examinations will commence from March 15th, 2026. Hall tickets can be downloaded starting next week.', 'examination', 'high', NOW() - INTERVAL '1 day', 'f0000001-0000-0000-0000-000000000003')
ON CONFLICT (id) DO NOTHING;

-- 7.14 Events
INSERT INTO events (id, title, description, category, venue, organizer, event_date, start_time, capacity, registration_deadline)
VALUES
    ('b2000001-0000-0000-0000-000000000001', 'HackCollege 2026 — 36-Hour National Hackathon', 'Build innovative AI, Web3, and IoT solutions. Mentors from top startups and prizes worth ₹5 Lakhs.', 'Technical', 'Main Auditorium & CS Labs', 'Google Developer Student Club', CURRENT_DATE + INTERVAL '10 days', '09:00:00', 300, NOW() + INTERVAL '8 days'),
    ('b2000001-0000-0000-0000-000000000002', 'Vibrance 2026 Cultural Fest', 'Annual inter-college cultural fest featuring music concerts, dance battles, drama, and art expos.', 'Cultural', 'Open Air Amphitheatre', 'Student Cultural Council', CURRENT_DATE + INTERVAL '20 days', '17:00:00', 1000, NOW() + INTERVAL '18 days')
ON CONFLICT (id) DO NOTHING;

-- 7.15 Workshops
INSERT INTO workshops (id, title, speaker, venue, date, start_time, capacity, description)
VALUES
    ('c2000001-0000-0000-0000-000000000001', 'Full-Stack Agentic AI with Supabase & Gemini', 'Vikramaditya Roy (Senior AI Architect)', 'Seminar Hall 2', CURRENT_DATE + INTERVAL '5 days', '10:00:00', 60, 'Hands-on masterclass building production LLM apps with Supabase Vector, PostgreSQL triggers, and Gemini 1.5.')
ON CONFLICT (id) DO NOTHING;

-- 7.16 Companies & Placements
INSERT INTO companies (id, name, website, description)
VALUES
    ('d2000001-0000-0000-0000-000000000001', 'Google', 'https://careers.google.com', 'Global Technology Leader in Search, Cloud, and AI'),
    ('d2000001-0000-0000-0000-000000000002', 'Microsoft', 'https://careers.microsoft.com', 'Empowering every person and organization to achieve more'),
    ('d2000001-0000-0000-0000-000000000003', 'Amazon', 'https://amazon.jobs', 'Pioneering E-Commerce and AWS Cloud Computing')
ON CONFLICT (id) DO NOTHING;

INSERT INTO placements (id, company_id, role, package, minimum_cgpa, maximum_backlogs, eligible_departments, required_skills, location, work_mode, description, application_deadline)
VALUES
    ('e2000001-0000-0000-0000-000000000001', 'd2000001-0000-0000-0000-000000000001', 'Software Development Engineer - I', 28.50, 8.00, 0, ARRAY['CSE', 'ECE'], ARRAY['Data Structures', 'Algorithms', 'C++', 'System Design'], 'Bangalore', 'hybrid', 'Design and implement scalable distributed backend microservices and intelligent cloud APIs.', NOW() + INTERVAL '14 days'),
    ('e2000001-0000-0000-0000-000000000002', 'd2000001-0000-0000-0000-000000000002', 'Software Engineer (Azure & AI)', 24.00, 7.50, 0, ARRAY['CSE', 'ECE'], ARRAY['Python', 'TypeScript', 'Cloud Architecture'], 'Hyderabad', 'hybrid', 'Develop next-gen generative AI applications and scalable microservices on Microsoft Azure.', NOW() + INTERVAL '10 days')
ON CONFLICT (id) DO NOTHING;

-- 7.17 Notifications
INSERT INTO notifications (id, user_id, type, title, message, is_read)
VALUES
    ('f3000001-0000-0000-0000-000000000001', 'f0000001-0000-0000-0000-000000000001', 'announcement', 'Placement Drive Scheduled', 'Google SDE-I drive application deadline is in 14 days.', FALSE),
    ('f3000001-0000-0000-0000-000000000002', 'f0000001-0000-0000-0000-000000000001', 'assignment', 'Assignment Due Soon', 'SQL Query Optimization assignment is due in 4 days.', FALSE)
ON CONFLICT (id) DO NOTHING;
