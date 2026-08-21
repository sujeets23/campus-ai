-- ============================================================
-- CollegeAI Database Seed: supabase/seed.sql
-- Description: Realistic production seed data with departments, courses, semesters, sections, subjects, profiles, timetable, attendance, assignments, results, announcements, events, workshops, and placements.
-- Valid Hexadecimal UUIDs only [0-9a-f]
-- ============================================================

-- 1. DEPARTMENTS
INSERT INTO departments (id, name, code, description, hod_name)
VALUES
    ('d0000001-0000-0000-0000-000000000001', 'Computer Science and Engineering', 'CSE', 'Department of Computer Science & Information Systems', 'Dr. Ramesh Kumar'),
    ('d0000001-0000-0000-0000-000000000002', 'Electronics and Communication Engineering', 'ECE', 'Department of Signal Processing and VLSI', 'Dr. Sunita Sharma'),
    ('d0000001-0000-0000-0000-000000000003', 'Mechanical Engineering', 'ME', 'Department of Mechanical & Robotics', 'Dr. Rajesh Verma'),
    ('d0000001-0000-0000-0000-000000000004', 'Civil Engineering', 'CE', 'Department of Structural & Civil Engineering', 'Dr. Meenakshi Sundaram'),
    ('d0000001-0000-0000-0000-000000000005', 'Management Studies', 'MBA', 'Department of Business Administration', 'Dr. Arvind Rao')
ON CONFLICT (id) DO NOTHING;

-- 2. COURSES
INSERT INTO courses (id, name, code, department_id, duration, description)
VALUES
    ('c0000001-0000-0000-0000-000000000001', 'Bachelor of Technology in Computer Science', 'BTECH-CSE', 'd0000001-0000-0000-0000-000000000001', '4 Years', 'Undergraduate Engineering Program in Computer Science'),
    ('c0000001-0000-0000-0000-000000000002', 'Bachelor of Technology in Electronics', 'BTECH-ECE', 'd0000001-0000-0000-0000-000000000002', '4 Years', 'Undergraduate Engineering Program in Electronics'),
    ('c0000001-0000-0000-0000-000000000003', 'Master of Business Administration', 'MBA-GEN', 'd0000001-0000-0000-0000-000000000005', '2 Years', 'Postgraduate Management Program')
ON CONFLICT (id) DO NOTHING;

-- 3. SEMESTERS
INSERT INTO semesters (id, name, year, semester_number, start_date, end_date, status)
VALUES
    ('a0000001-0000-0000-0000-000000000005', 'Semester 5', 3, 5, '2025-08-01', '2025-12-20', 'completed'),
    ('a0000001-0000-0000-0000-000000000006', 'Semester 6', 3, 6, '2026-01-10', '2026-05-30', 'active')
ON CONFLICT (id) DO NOTHING;

-- 4. SECTIONS
INSERT INTO sections (id, name, course_id, semester_id, department_id, academic_year)
VALUES
    ('b0000001-0000-0000-0000-000000000001', 'A', 'c0000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000006', 'd0000001-0000-0000-0000-000000000001', '2025-2026'),
    ('b0000001-0000-0000-0000-000000000002', 'B', 'c0000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000006', 'd0000001-0000-0000-0000-000000000001', '2025-2026')
ON CONFLICT (id) DO NOTHING;

-- 5. SUBJECTS
INSERT INTO subjects (id, name, code, credits, department_id, course_id, semester_id, subject_type)
VALUES
    ('e0000001-0000-0000-0000-000000000001', 'Database Management Systems', 'CS501', 4, 'd0000001-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000005', 'theory'),
    ('e0000001-0000-0000-0000-000000000002', 'Computer Networks', 'CS502', 4, 'd0000001-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000005', 'theory'),
    ('e0000001-0000-0000-0000-000000000003', 'Theory of Computation', 'CS503', 3, 'd0000001-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000005', 'theory'),
    ('e0000001-0000-0000-0000-000000000004', 'Software Engineering', 'CS504', 3, 'd0000001-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000005', 'theory'),
    ('e0000001-0000-0000-0000-000000000005', 'Machine Learning & AI', 'CS505', 4, 'd0000001-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000005', 'elective'),
    ('e0000001-0000-0000-0000-000000000006', 'Database Systems Lab', 'CS511', 2, 'd0000001-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000005', 'lab')
ON CONFLICT (id) DO NOTHING;

-- 6. PROFILES
INSERT INTO profiles (id, full_name, email, phone, role, department_id)
VALUES
    ('f0000001-0000-0000-0000-000000000001', 'Aarav Patel', 'student@example.com', '+91 98765 43210', 'student', 'd0000001-0000-0000-0000-000000000001'),
    ('f0000001-0000-0000-0000-000000000002', 'Dr. Ramesh Kumar', 'faculty@example.com', '+91 98765 43211', 'faculty', 'd0000001-0000-0000-0000-000000000001'),
    ('f0000001-0000-0000-0000-000000000003', 'Admin Principal', 'admin@example.com', '+91 98765 43212', 'admin', NULL),
    ('f0000001-0000-0000-0000-000000000004', 'Vikram Malhotra', 'placement@example.com', '+91 98765 43213', 'placement_officer', NULL)
ON CONFLICT (id) DO UPDATE SET full_name = EXCLUDED.full_name, role = EXCLUDED.role;

-- 7. FACULTY
INSERT INTO faculty (id, profile_id, faculty_id, full_name, department_id, designation, email, phone)
VALUES
    ('f1000001-0000-0000-0000-000000000001', 'f0000001-0000-0000-0000-000000000002', 'FAC-CSE-001', 'Dr. Ramesh Kumar', 'd0000001-0000-0000-0000-000000000001', 'Professor & HOD', 'faculty@example.com', '+91 98765 43211')
ON CONFLICT (id) DO NOTHING;

-- 8. STUDENTS
INSERT INTO students (id, profile_id, student_id, roll_number, department_id, course_id, current_semester_id, section_id, cgpa, academic_status)
VALUES
    ('a1000001-0000-0000-0000-000000000001', 'f0000001-0000-0000-0000-000000000001', 'CS21B1001', '21CS01', 'd0000001-0000-0000-0000-000000000001', 'c0000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000006', 'b0000001-0000-0000-0000-000000000001', 8.52, 'regular')
ON CONFLICT (id) DO NOTHING;

-- 9. TIMETABLE
INSERT INTO timetable (id, section_id, section, subject_id, faculty_id, day_of_week, start_time, end_time, room_number)
VALUES
    ('b1000001-0000-0000-0000-000000000001', 'b0000001-0000-0000-0000-000000000001', 'A', 'e0000001-0000-0000-0000-000000000001', 'f1000001-0000-0000-0000-000000000001', 1, '09:00:00', '10:00:00', 'LH-301'),
    ('b1000001-0000-0000-0000-000000000002', 'b0000001-0000-0000-0000-000000000001', 'A', 'e0000001-0000-0000-0000-000000000002', 'f1000001-0000-0000-0000-000000000001', 1, '10:15:00', '11:15:00', 'LH-301'),
    ('b1000001-0000-0000-0000-000000000003', 'b0000001-0000-0000-0000-000000000001', 'A', 'e0000001-0000-0000-0000-000000000005', 'f1000001-0000-0000-0000-000000000001', 1, '11:30:00', '12:30:00', 'Lab-AI')
ON CONFLICT (id) DO NOTHING;

-- 10. ATTENDANCE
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

-- 11. ASSIGNMENTS
INSERT INTO assignments (id, subject_id, faculty_id, title, description, max_marks, due_date)
VALUES
    ('e1000001-0000-0000-0000-000000000001', 'e0000001-0000-0000-0000-000000000001', 'f1000001-0000-0000-0000-000000000001', 'SQL Query Optimization & Indexing Assignment', 'Design B+ Tree indexes and analyze query execution plans for an e-commerce database.', 100, NOW() + INTERVAL '4 days'),
    ('e1000001-0000-0000-0000-000000000002', 'e0000001-0000-0000-0000-000000000005', 'f1000001-0000-0000-0000-000000000001', 'Neural Network Implementation from Scratch', 'Implement forward propagation, backprop, and cross-entropy loss in Python with NumPy.', 100, NOW() + INTERVAL '7 days')
ON CONFLICT (id) DO NOTHING;

-- 12. RESULTS
INSERT INTO results (id, student_id, subject_id, semester_id, internal_marks, external_marks, grade, grade_point, published)
VALUES
    ('f2000001-0000-0000-0000-000000000001', 'a1000001-0000-0000-0000-000000000001', 'e0000001-0000-0000-0000-000000000001', 'a0000001-0000-0000-0000-000000000005', 46.00, 48.00, 'A+', 9.0, TRUE),
    ('f2000001-0000-0000-0000-000000000002', 'a1000001-0000-0000-0000-000000000001', 'e0000001-0000-0000-0000-000000000002', 'a0000001-0000-0000-0000-000000000005', 43.00, 45.00, 'A', 8.5, TRUE),
    ('f2000001-0000-0000-0000-000000000003', 'a1000001-0000-0000-0000-000000000001', 'e0000001-0000-0000-0000-000000000005', 'a0000001-0000-0000-0000-000000000005', 49.00, 49.00, 'O', 10.0, TRUE)
ON CONFLICT (id) DO NOTHING;

-- 13. ANNOUNCEMENTS
INSERT INTO announcements (id, title, description, category, priority, published_at, created_by)
VALUES
    ('a2000001-0000-0000-0000-000000000001', 'Campus Placement Drive 2026 Registration Open', 'Major tech firms Google, Microsoft, Amazon, and Infosys are visiting campus for 2026 batch placements. Ensure your resume and CGPA are updated.', 'placement', 'urgent', NOW() - INTERVAL '2 hours', 'f0000001-0000-0000-0000-000000000004'),
    ('a2000001-0000-0000-0000-000000000002', 'Mid-Term Examination Schedule Released', 'The Mid-Term theory examinations will commence from March 15th, 2026. Hall tickets can be downloaded starting next week.', 'examination', 'high', NOW() - INTERVAL '1 day', 'f0000001-0000-0000-0000-000000000003')
ON CONFLICT (id) DO NOTHING;

-- 14. EVENTS
INSERT INTO events (id, title, description, category, venue, organizer, event_date, start_time, capacity, registration_deadline)
VALUES
    ('b2000001-0000-0000-0000-000000000001', 'HackCollege 2026 — 36-Hour National Hackathon', 'Build innovative AI, Web3, and IoT solutions. Mentors from top startups and prizes worth ₹5 Lakhs.', 'Technical', 'Main Auditorium & CS Labs', 'Google Developer Student Club', CURRENT_DATE + INTERVAL '10 days', '09:00:00', 300, NOW() + INTERVAL '8 days'),
    ('b2000001-0000-0000-0000-000000000002', 'Vibrance 2026 Cultural Fest', 'Annual inter-college cultural fest featuring music concerts, dance battles, drama, and art expos.', 'Cultural', 'Open Air Amphitheatre', 'Student Cultural Council', CURRENT_DATE + INTERVAL '20 days', '17:00:00', 1000, NOW() + INTERVAL '18 days')
ON CONFLICT (id) DO NOTHING;

-- 15. WORKSHOPS
INSERT INTO workshops (id, title, speaker, venue, date, start_time, capacity, description)
VALUES
    ('c2000001-0000-0000-0000-000000000001', 'Full-Stack Agentic AI with Supabase & Gemini', 'Vikramaditya Roy (Senior AI Architect)', 'Seminar Hall 2', CURRENT_DATE + INTERVAL '5 days', '10:00:00', 60, 'Hands-on masterclass building production LLM apps with Supabase Vector, PostgreSQL triggers, and Gemini 1.5.')
ON CONFLICT (id) DO NOTHING;

-- 16. COMPANIES & PLACEMENTS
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

-- 17. NOTIFICATIONS
INSERT INTO notifications (id, user_id, type, title, message, is_read)
VALUES
    ('f3000001-0000-0000-0000-000000000001', 'f0000001-0000-0000-0000-000000000001', 'announcement', 'Placement Drive Scheduled', 'Google SDE-I drive application deadline is in 14 days.', FALSE),
    ('f3000001-0000-0000-0000-000000000002', 'f0000001-0000-0000-0000-000000000001', 'assignment', 'Assignment Due Soon', 'SQL Query Optimization assignment is due in 4 days.', FALSE)
ON CONFLICT (id) DO NOTHING;
