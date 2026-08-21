-- ============================================================
-- CollegeAI Database Migration: 00004_row_level_security.sql
-- Description: Complete Row Level Security (RLS) policies and security roles
-- ============================================================

-- ------------------------------------------------------------
-- SECURITY HELPER FUNCTIONS
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION get_current_user_role()
RETURNS TEXT AS $$
    SELECT role FROM profiles WHERE user_id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION is_admin()
RETURNS BOOLEAN AS $$
    SELECT EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'admin');
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION is_faculty()
RETURNS BOOLEAN AS $$
    SELECT EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'faculty');
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION is_student()
RETURNS BOOLEAN AS $$
    SELECT EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'student');
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION is_placement_officer()
RETURNS BOOLEAN AS $$
    SELECT EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role = 'placement_officer');
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION get_current_student_id()
RETURNS UUID AS $$
    SELECT id FROM students WHERE user_id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

CREATE OR REPLACE FUNCTION get_current_faculty_id()
RETURNS UUID AS $$
    SELECT id FROM faculty WHERE user_id = auth.uid();
$$ LANGUAGE sql STABLE SECURITY DEFINER;

-- ------------------------------------------------------------
-- ENABLE RLS ON ALL TABLES
-- ------------------------------------------------------------
ALTER TABLE departments ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE semesters ENABLE ROW LEVEL SECURITY;
ALTER TABLE sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE faculty ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE faculty_subjects ENABLE ROW LEVEL SECURITY;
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
ALTER TABLE user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------
-- 1. DEPARTMENTS, COURSES, SEMESTERS, SECTIONS, SUBJECTS
-- Authenticated users can read; Admins can manage
-- ------------------------------------------------------------
CREATE POLICY "Authenticated read departments" ON departments FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Admin manage departments" ON departments FOR ALL TO authenticated USING (is_admin());

CREATE POLICY "Authenticated read courses" ON courses FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Admin manage courses" ON courses FOR ALL TO authenticated USING (is_admin());

CREATE POLICY "Authenticated read semesters" ON semesters FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Admin manage semesters" ON semesters FOR ALL TO authenticated USING (is_admin());

CREATE POLICY "Authenticated read sections" ON sections FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Admin manage sections" ON sections FOR ALL TO authenticated USING (is_admin());

CREATE POLICY "Authenticated read subjects" ON subjects FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Admin manage subjects" ON subjects FOR ALL TO authenticated USING (is_admin());

CREATE POLICY "Authenticated read attendance_thresholds" ON attendance_thresholds FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Admin manage attendance_thresholds" ON attendance_thresholds FOR ALL TO authenticated USING (is_admin());

-- ------------------------------------------------------------
-- 2. PROFILES
-- ------------------------------------------------------------
CREATE POLICY "Users view own profile or faculty/admin view all" ON profiles FOR SELECT TO authenticated
USING (user_id = auth.uid() OR is_admin() OR is_faculty() OR is_placement_officer());

CREATE POLICY "Users update own profile" ON profiles FOR UPDATE TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Admin manage all profiles" ON profiles FOR ALL TO authenticated
USING (is_admin());

-- ------------------------------------------------------------
-- 3. STUDENTS & FACULTY
-- ------------------------------------------------------------
CREATE POLICY "Students view own record" ON students FOR SELECT TO authenticated
USING (user_id = auth.uid() OR is_faculty() OR is_admin() OR is_placement_officer());

CREATE POLICY "Admin manage students" ON students FOR ALL TO authenticated
USING (is_admin());

CREATE POLICY "Faculty view own record and all colleagues" ON faculty FOR SELECT TO authenticated
USING (TRUE);

CREATE POLICY "Admin manage faculty" ON faculty FOR ALL TO authenticated
USING (is_admin());

-- ------------------------------------------------------------
-- 4. ENROLLMENTS & FACULTY SUBJECTS
-- ------------------------------------------------------------
CREATE POLICY "View class enrollments" ON class_enrollments FOR SELECT TO authenticated
USING (student_id = get_current_student_id() OR is_faculty() OR is_admin());

CREATE POLICY "Admin manage class enrollments" ON class_enrollments FOR ALL TO authenticated
USING (is_admin());

CREATE POLICY "View faculty subjects" ON faculty_subjects FOR SELECT TO authenticated
USING (faculty_id = get_current_faculty_id() OR is_admin() OR is_student());

CREATE POLICY "Admin manage faculty subjects" ON faculty_subjects FOR ALL TO authenticated
USING (is_admin());

-- ------------------------------------------------------------
-- 5. TIMETABLE
-- ------------------------------------------------------------
CREATE POLICY "View timetable" ON timetable FOR SELECT TO authenticated
USING (TRUE);

CREATE POLICY "Admin manage timetable" ON timetable FOR ALL TO authenticated
USING (is_admin());

-- ------------------------------------------------------------
-- 6. ATTENDANCE & ATTENDANCE RECORDS
-- ------------------------------------------------------------
CREATE POLICY "Faculty view/manage their attendance sessions" ON attendance FOR ALL TO authenticated
USING (faculty_id = get_current_faculty_id() OR is_admin());

CREATE POLICY "Students view attendance sessions" ON attendance FOR SELECT TO authenticated
USING (is_student());

CREATE POLICY "Students view own attendance records" ON attendance_records FOR SELECT TO authenticated
USING (student_id = get_current_student_id() OR is_faculty() OR is_admin());

CREATE POLICY "Faculty manage attendance records for their classes" ON attendance_records FOR ALL TO authenticated
USING (
    is_admin() OR 
    EXISTS (
        SELECT 1 FROM attendance a 
        WHERE a.id = attendance_records.attendance_id 
          AND a.faculty_id = get_current_faculty_id()
    )
);

-- ------------------------------------------------------------
-- 7. ASSIGNMENTS & SUBMISSIONS
-- ------------------------------------------------------------
CREATE POLICY "View assignments" ON assignments FOR SELECT TO authenticated
USING (TRUE);

CREATE POLICY "Faculty manage own assignments" ON assignments FOR ALL TO authenticated
USING (faculty_id = get_current_faculty_id() OR is_admin());

CREATE POLICY "Students manage own submissions" ON assignment_submissions FOR ALL TO authenticated
USING (student_id = get_current_student_id() OR is_faculty() OR is_admin());

-- ------------------------------------------------------------
-- 8. RESULTS
-- ------------------------------------------------------------
CREATE POLICY "Students view own published results" ON results FOR SELECT TO authenticated
USING ((student_id = get_current_student_id() AND published = TRUE) OR is_faculty() OR is_admin());

CREATE POLICY "Faculty/Admin manage results" ON results FOR ALL TO authenticated
USING (is_faculty() OR is_admin());

-- ------------------------------------------------------------
-- 9. ANNOUNCEMENTS & READ STATUS
-- ------------------------------------------------------------
CREATE POLICY "View published announcements" ON announcements FOR SELECT TO authenticated
USING (is_published = TRUE OR is_admin() OR created_by = auth.uid());

CREATE POLICY "Faculty/Admin create announcements" ON announcements FOR INSERT TO authenticated
WITH CHECK (is_faculty() OR is_admin() OR is_placement_officer());

CREATE POLICY "Authors/Admin manage announcements" ON announcements FOR ALL TO authenticated
USING (created_by = auth.uid() OR is_admin());

CREATE POLICY "Manage own announcement reads" ON announcement_reads FOR ALL TO authenticated
USING (user_id = auth.uid());

-- ------------------------------------------------------------
-- 10. EVENTS & WORKSHOPS
-- ------------------------------------------------------------
CREATE POLICY "View events" ON events FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Manage events" ON events FOR ALL TO authenticated USING (is_admin() OR created_by = auth.uid());

CREATE POLICY "View/Manage event registrations" ON event_registrations FOR ALL TO authenticated
USING (student_id = get_current_student_id() OR is_admin());

CREATE POLICY "View workshops" ON workshops FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Manage workshops" ON workshops FOR ALL TO authenticated USING (is_admin() OR created_by = auth.uid());

CREATE POLICY "View/Manage workshop registrations" ON workshop_registrations FOR ALL TO authenticated
USING (student_id = get_current_student_id() OR is_admin());

-- ------------------------------------------------------------
-- 11. CO-CURRICULAR ACTIVITIES
-- ------------------------------------------------------------
CREATE POLICY "Students manage own activities" ON activities FOR ALL TO authenticated
USING (student_id = get_current_student_id() OR is_admin());

-- ------------------------------------------------------------
-- 12. MESSAGES & CONVERSATIONS
-- ------------------------------------------------------------
CREATE POLICY "Participants view conversation" ON conversations FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM conversation_participants cp 
        WHERE cp.conversation_id = conversations.id 
          AND cp.user_id = auth.uid()
    ) OR is_admin()
);

CREATE POLICY "Manage conversation participants" ON conversation_participants FOR ALL TO authenticated
USING (user_id = auth.uid() OR is_admin());

CREATE POLICY "Participants view/send messages" ON messages FOR ALL TO authenticated
USING (
    EXISTS (
        SELECT 1 FROM conversation_participants cp 
        WHERE cp.conversation_id = messages.conversation_id 
          AND cp.user_id = auth.uid()
    ) OR is_admin()
);

-- ------------------------------------------------------------
-- 13. PLACEMENTS & APPLICATIONS
-- ------------------------------------------------------------
CREATE POLICY "View companies" ON companies FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Placement officers manage companies" ON companies FOR ALL TO authenticated USING (is_placement_officer() OR is_admin());

CREATE POLICY "View placements" ON placements FOR SELECT TO authenticated USING (TRUE);
CREATE POLICY "Placement officers manage placements" ON placements FOR ALL TO authenticated USING (is_placement_officer() OR is_admin());

CREATE POLICY "Students manage own applications" ON placement_applications FOR ALL TO authenticated
USING (student_id = get_current_student_id() OR is_placement_officer() OR is_admin());

-- ------------------------------------------------------------
-- 14. NOTIFICATIONS & PREFERENCES
-- ------------------------------------------------------------
CREATE POLICY "Users view/manage own notifications" ON notifications FOR ALL TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Users view/manage own preferences" ON user_preferences FOR ALL TO authenticated
USING (user_id = auth.uid());

-- ------------------------------------------------------------
-- 15. AUDIT LOGS
-- ------------------------------------------------------------
CREATE POLICY "Admins view audit logs" ON audit_logs FOR SELECT TO authenticated
USING (is_admin());

CREATE POLICY "System insert audit logs" ON audit_logs FOR INSERT TO authenticated
WITH CHECK (TRUE);
