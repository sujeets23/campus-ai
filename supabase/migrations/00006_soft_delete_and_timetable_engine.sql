-- ============================================================
-- CollegeAI Database Migration: 00006_soft_delete_and_timetable_engine.sql
-- Description: Soft-delete architecture (is_deleted, deleted_at, deleted_by)
--              across all modules, academic timetable engine enhancements,
--              status flags, and updated RLS policies.
-- ============================================================

-- 1. ADD SOFT DELETE FIELDS TO APPLICABLE TABLES
DO $$
DECLARE
    tbl text;
    tables text[] := ARRAY[
        'events',
        'announcements',
        'workshops',
        'assignments',
        'timetable',
        'placements',
        'lesson_plans',
        'study_materials',
        'activities',
        'assessments',
        'departments',
        'courses',
        'subjects'
    ];
BEGIN
    FOREACH tbl IN ARRAY tables LOOP
        IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = tbl) THEN
            -- is_deleted
            IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = tbl AND column_name = 'is_deleted') THEN
                EXECUTE format('ALTER TABLE %I ADD COLUMN is_deleted BOOLEAN NOT NULL DEFAULT FALSE;', tbl);
            END IF;
            -- deleted_at
            IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = tbl AND column_name = 'deleted_at') THEN
                EXECUTE format('ALTER TABLE %I ADD COLUMN deleted_at TIMESTAMPTZ NULL;', tbl);
            END IF;
            -- deleted_by
            IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = tbl AND column_name = 'deleted_by') THEN
                EXECUTE format('ALTER TABLE %I ADD COLUMN deleted_by UUID NULL REFERENCES auth.users(id) ON DELETE SET NULL;', tbl);
            END IF;
            -- index for fast filtering
            EXECUTE format('CREATE INDEX IF NOT EXISTS idx_%I_is_deleted ON %I(is_deleted);', tbl, tbl);
        END IF;
    END LOOP;
END $$;

-- 2. ENHANCE TIMETABLE TABLE WITH STATUS, WEEK & TERM
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_schema = 'public' AND table_name = 'timetable') THEN
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'timetable' AND column_name = 'status') THEN
            ALTER TABLE timetable ADD COLUMN status TEXT NOT NULL DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'rescheduled', 'cancelled', 'completed'));
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'timetable' AND column_name = 'week_number') THEN
            ALTER TABLE timetable ADD COLUMN week_number INT NOT NULL DEFAULT 1;
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'timetable' AND column_name = 'academic_term') THEN
            ALTER TABLE timetable ADD COLUMN academic_term TEXT NOT NULL DEFAULT 'Spring 2026';
        END IF;
        IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'timetable' AND column_name = 'notes') THEN
            ALTER TABLE timetable ADD COLUMN notes TEXT NULL;
        END IF;
    END IF;
END $$;

-- 3. ENABLE REALTIME ON KEY TABLES
ALTER PUBLICATION supabase_realtime ADD TABLE timetable;
ALTER PUBLICATION supabase_realtime ADD TABLE announcements;
ALTER PUBLICATION supabase_realtime ADD TABLE events;
ALTER PUBLICATION supabase_realtime ADD TABLE lesson_plans;

-- 4. UPDATE RLS POLICIES FOR TIMETABLE & SOFT-DELETE OPERATIONS
-- Timetable: Allow authenticated read of all timetable records
DROP POLICY IF EXISTS "View timetable" ON timetable;
CREATE POLICY "View timetable" ON timetable FOR SELECT TO authenticated
USING (TRUE);

-- Timetable: Faculty can insert, update, soft-delete their own classes or assigned subjects
DROP POLICY IF EXISTS "Faculty manage timetable" ON timetable;
CREATE POLICY "Faculty manage timetable" ON timetable FOR ALL TO authenticated
USING (
    is_admin() OR 
    faculty_id = get_current_faculty_id() OR
    EXISTS (
        SELECT 1 FROM faculty_subjects fs 
        WHERE fs.subject_id = timetable.subject_id 
          AND fs.faculty_id = get_current_faculty_id()
    )
);

-- Timetable: Admin can manage all
DROP POLICY IF EXISTS "Admin manage timetable" ON timetable;
CREATE POLICY "Admin manage timetable" ON timetable FOR ALL TO authenticated
USING (is_admin());

-- Announcements: Authors & Admins can soft-delete / restore
DROP POLICY IF EXISTS "Authors/Admin manage announcements" ON announcements;
CREATE POLICY "Authors/Admin manage announcements" ON announcements FOR ALL TO authenticated
USING (created_by = auth.uid() OR is_admin() OR is_faculty() OR is_placement_officer());

-- Events: Admins and Faculty can manage
DROP POLICY IF EXISTS "Manage events" ON events;
CREATE POLICY "Manage events" ON events FOR ALL TO authenticated
USING (is_admin() OR is_faculty() OR created_by = auth.uid());

-- Lesson Plans: Faculty manage own and view others
DROP POLICY IF EXISTS "Faculty manage own lesson_plans" ON lesson_plans;
CREATE POLICY "Faculty manage own lesson_plans" ON lesson_plans FOR ALL TO authenticated
USING (faculty_id = get_current_faculty_id() OR is_admin());
