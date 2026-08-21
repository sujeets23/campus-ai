-- ============================================================
-- CollegeAI Database Migration: 00002_functions_and_triggers.sql
-- Description: Stored procedures, RPCs, attendance & GPA calculations, and triggers
-- ============================================================

-- Generic updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers to all core tables
DO $$
DECLARE
    t TEXT;
BEGIN
    FOR t IN 
        SELECT table_name 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
          AND table_name IN (
            'departments', 'profiles', 'courses', 'semesters', 'sections', 
            'subjects', 'students', 'faculty', 'class_enrollments', 'faculty_subjects',
            'timetable', 'attendance', 'attendance_records', 'assignments',
            'assignment_submissions', 'results', 'announcements', 'events',
            'workshops', 'activities', 'conversations', 'companies', 'placements',
            'placement_applications', 'notifications', 'user_preferences'
          )
    LOOP
        EXECUTE format('DROP TRIGGER IF EXISTS trg_update_%I ON %I;', t, t);
        EXECUTE format('CREATE TRIGGER trg_update_%I BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();', t, t);
    END LOOP;
END;
$$;

-- ------------------------------------------------------------
-- 1. ATTENDANCE CALCULATION RPC
-- Calculates attendance dynamically from raw session records
-- ------------------------------------------------------------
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
    -- Read active threshold
    SELECT normal_min, warning_min INTO v_normal_thresh, v_warn_thresh 
    FROM attendance_thresholds 
    LIMIT 1;

    IF v_normal_thresh IS NULL THEN
        v_normal_thresh := 75.0;
        v_warn_thresh := 65.0;
    END IF;

    -- Aggregate subject-wise attendance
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
                    'attendance_percentage', CASE WHEN total_classes > 0 THEN ROUND((attended_classes::numeric / total_classes::numeric) * 100, 2) ELSE 0 END,
                    'attendance_status', CASE 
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
        'classes_attended', v_total_attended,
        'attendance_status', v_overall_status,
        'by_subject', v_subject_list
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ------------------------------------------------------------
-- 2. SGPA CALCULATION RPC
-- SGPA = sum(grade_point * credits) / sum(credits)
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION calculate_sgpa(p_student_id UUID, p_semester_id UUID)
RETURNS NUMERIC AS $$
DECLARE
    v_total_points NUMERIC := 0;
    v_total_credits NUMERIC := 0;
BEGIN
    SELECT 
        COALESCE(SUM(r.grade_point * s.credits), 0),
        COALESCE(SUM(s.credits), 0)
    INTO v_total_points, v_total_credits
    FROM results r
    JOIN subjects s ON s.id = r.subject_id
    WHERE r.student_id = p_student_id 
      AND r.semester_id = p_semester_id
      AND r.published = TRUE;

    IF v_total_credits > 0 THEN
        RETURN ROUND(v_total_points / v_total_credits, 2);
    ELSE
        RETURN 0.00;
    END IF;
END;
$$ LANGUAGE plpgsql STABLE;

-- ------------------------------------------------------------
-- 3. CGPA CALCULATION RPC
-- CGPA = sum(grade_point * credits) / sum(credits) across all semesters
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION calculate_cgpa(p_student_id UUID)
RETURNS NUMERIC AS $$
DECLARE
    v_total_points NUMERIC := 0;
    v_total_credits NUMERIC := 0;
BEGIN
    SELECT 
        COALESCE(SUM(r.grade_point * s.credits), 0),
        COALESCE(SUM(s.credits), 0)
    INTO v_total_points, v_total_credits
    FROM results r
    JOIN subjects s ON s.id = r.subject_id
    WHERE r.student_id = p_student_id
      AND r.published = TRUE;

    IF v_total_credits > 0 THEN
        RETURN ROUND(v_total_points / v_total_credits, 2);
    ELSE
        RETURN 0.00;
    END IF;
END;
$$ LANGUAGE plpgsql STABLE;

-- ------------------------------------------------------------
-- 4. ATOMIC EVENT REGISTRATION RPC (With Capacity & Deadline Lock)
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION register_for_event(p_event_id UUID, p_student_id UUID)
RETURNS JSONB AS $$
DECLARE
    v_event RECORD;
    v_reg_count INT;
BEGIN
    -- Lock event row
    SELECT * INTO v_event FROM events WHERE id = p_event_id FOR UPDATE;
    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', FALSE, 'error', 'Event not found.');
    END IF;

    -- Check status
    IF v_event.status <> 'open' THEN
        RETURN jsonb_build_object('success', FALSE, 'error', 'Event registration is closed.');
    END IF;

    -- Check deadline
    IF v_event.registration_deadline IS NOT NULL AND v_event.registration_deadline < NOW() THEN
        RETURN jsonb_build_object('success', FALSE, 'error', 'Registration deadline has passed.');
    END IF;

    -- Check duplicate
    IF EXISTS (SELECT 1 FROM event_registrations WHERE event_id = p_event_id AND student_id = p_student_id) THEN
        RETURN jsonb_build_object('success', FALSE, 'error', 'Already registered for this event.');
    END IF;

    -- Check capacity
    SELECT COUNT(*) INTO v_reg_count FROM event_registrations WHERE event_id = p_event_id AND status = 'registered';
    IF v_event.capacity IS NOT NULL AND v_reg_count >= v_event.capacity THEN
        RETURN jsonb_build_object('success', FALSE, 'error', 'Event capacity is full.');
    END IF;

    -- Insert registration
    INSERT INTO event_registrations (event_id, student_id, status)
    VALUES (p_event_id, p_student_id, 'registered');

    RETURN jsonb_build_object('success', TRUE, 'message', 'Successfully registered for event.');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ------------------------------------------------------------
-- 5. ATOMIC WORKSHOP REGISTRATION RPC
-- ------------------------------------------------------------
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

-- ------------------------------------------------------------
-- 6. AUTH USER SIGNUP TRIGGER
-- Creates default profile and user_preferences upon auth.users creation
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    v_role TEXT;
    v_name TEXT;
BEGIN
    v_role := COALESCE(NEW.raw_user_meta_data->>'role', 'student');
    v_name := COALESCE(NEW.raw_user_meta_data->>'full_name', SPLIT_PART(NEW.email, '@', 1));

    INSERT INTO public.profiles (user_id, full_name, email, role)
    VALUES (NEW.id, v_name, NEW.email, v_role)
    ON CONFLICT (user_id) DO NOTHING;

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
