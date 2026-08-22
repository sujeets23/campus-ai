-- ============================================================
-- CollegeAI Database Migration: 00005_academic_and_faculty_erp.sql
-- Description: Academic Years, Study Materials, Lesson Plans, Assessments,
--              Assessment Marks, Faculty Remarks, and Scoped RLS Policies
-- ============================================================

-- 1. Academic Years Table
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

-- 2. Study Materials Table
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

-- 3. Lesson / Topic Plans Table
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

-- 4. Assessments Table (Exams, Quizzes, Midterms, Practicals)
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
    status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'closed')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Assessment Marks Table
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

-- 6. Faculty Remarks (Private Notes vs Student-Visible Feedback)
CREATE TABLE IF NOT EXISTS faculty_remarks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    faculty_id UUID NOT NULL REFERENCES faculty(id) ON DELETE CASCADE,
    subject_id UUID REFERENCES subjects(id) ON DELETE CASCADE,
    category TEXT NOT NULL DEFAULT 'academic' CHECK (category IN ('academic', 'attendance', 'discipline', 'performance', 'general')),
    remark TEXT NOT NULL,
    is_private BOOLEAN NOT NULL DEFAULT TRUE, -- TRUE = private to faculty/admin; FALSE = visible to student
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. Add storage bucket for faculty materials if not present
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
    ('faculty-materials', 'faculty-materials', TRUE, 52428800, ARRAY['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'image/png', 'image/jpeg', 'text/plain'])
ON CONFLICT (id) DO UPDATE SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit;

-- 8. Indexes for performance
CREATE INDEX IF NOT EXISTS idx_study_materials_subject ON study_materials(subject_id);
CREATE INDEX IF NOT EXISTS idx_study_materials_faculty ON study_materials(faculty_id);
CREATE INDEX IF NOT EXISTS idx_lesson_plans_subject ON lesson_plans(subject_id);
CREATE INDEX IF NOT EXISTS idx_lesson_plans_faculty ON lesson_plans(faculty_id);
CREATE INDEX IF NOT EXISTS idx_assessments_subject ON assessments(subject_id);
CREATE INDEX IF NOT EXISTS idx_assessments_faculty ON assessments(faculty_id);
CREATE INDEX IF NOT EXISTS idx_assessment_marks_assessment ON assessment_marks(assessment_id);
CREATE INDEX IF NOT EXISTS idx_assessment_marks_student ON assessment_marks(student_id);
CREATE INDEX IF NOT EXISTS idx_faculty_remarks_student ON faculty_remarks(student_id);
CREATE INDEX IF NOT EXISTS idx_faculty_remarks_faculty ON faculty_remarks(faculty_id);

-- 9. Enable RLS
ALTER TABLE academic_years ENABLE ROW LEVEL SECURITY;
ALTER TABLE study_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesson_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessments ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_marks ENABLE ROW LEVEL SECURITY;
ALTER TABLE faculty_remarks ENABLE ROW LEVEL SECURITY;

-- 10. RLS Policies
-- Academic Years
CREATE POLICY "Authenticated read academic_years" ON academic_years FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Admin manage academic_years" ON academic_years FOR ALL TO authenticated USING (is_admin());

-- Study Materials
CREATE POLICY "Authenticated read study_materials" ON study_materials FOR SELECT TO authenticated
USING (visibility = 'public' OR is_admin() OR faculty_id = get_current_faculty_id() OR (is_student() AND visibility != 'private'));
CREATE POLICY "Faculty manage study_materials" ON study_materials FOR ALL TO authenticated
USING (faculty_id = get_current_faculty_id() OR is_admin());

-- Lesson Plans
CREATE POLICY "Faculty manage own lesson_plans" ON lesson_plans FOR ALL TO authenticated
USING (faculty_id = get_current_faculty_id() OR is_admin());
CREATE POLICY "Students read lesson_plans" ON lesson_plans FOR SELECT TO authenticated
USING (is_student());

-- Assessments
CREATE POLICY "Faculty manage own assessments" ON assessments FOR ALL TO authenticated
USING (faculty_id = get_current_faculty_id() OR is_admin());
CREATE POLICY "Students view published assessments" ON assessments FOR SELECT TO authenticated
USING (status != 'draft');

-- Assessment Marks
CREATE POLICY "Faculty manage assessment_marks" ON assessment_marks FOR ALL TO authenticated
USING (
    is_admin() OR 
    EXISTS (SELECT 1 FROM assessments a WHERE a.id = assessment_marks.assessment_id AND a.faculty_id = get_current_faculty_id())
);
CREATE POLICY "Students view own assessment_marks" ON assessment_marks FOR SELECT TO authenticated
USING (student_id = get_current_student_id());

-- Faculty Remarks
CREATE POLICY "Faculty manage remarks" ON faculty_remarks FOR ALL TO authenticated
USING (faculty_id = get_current_faculty_id() OR is_admin());
CREATE POLICY "Students view public remarks only" ON faculty_remarks FOR SELECT TO authenticated
USING (student_id = get_current_student_id() AND is_private = FALSE);
