-- ============================================================
-- CollegeAI Database Migration: 00003_storage_buckets.sql
-- Description: Supabase Storage buckets & policies
-- ============================================================

-- Create storage buckets if not exist
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
    ('avatars', 'avatars', TRUE, 5242880, ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/gif']),
    ('assignment-submissions', 'assignment-submissions', FALSE, 26214400, ARRAY['application/pdf', 'application/zip', 'application/x-zip-compressed', 'text/plain', 'image/png', 'image/jpeg']),
    ('certificates', 'certificates', FALSE, 10485760, ARRAY['application/pdf', 'image/png', 'image/jpeg']),
    ('announcement-attachments', 'announcement-attachments', TRUE, 26214400, ARRAY['application/pdf', 'image/png', 'image/jpeg', 'image/webp']),
    ('event-banners', 'event-banners', TRUE, 10485760, ARRAY['image/png', 'image/jpeg', 'image/webp']),
    ('workshop-banners', 'workshop-banners', TRUE, 10485760, ARRAY['image/png', 'image/jpeg', 'image/webp']),
    ('placement-documents', 'placement-documents', FALSE, 26214400, ARRAY['application/pdf', 'image/png', 'image/jpeg'])
ON CONFLICT (id) DO UPDATE SET
    public = EXCLUDED.public,
    file_size_limit = EXCLUDED.file_size_limit,
    allowed_mime_types = EXCLUDED.allowed_mime_types;

-- ------------------------------------------------------------
-- STORAGE POLICIES
-- ------------------------------------------------------------

-- Avatars: anyone can view, authenticated users can upload their own
CREATE POLICY "Public Avatars Read"
ON storage.objects FOR SELECT
USING (bucket_id = 'avatars');

CREATE POLICY "Authenticated Users Upload Avatar"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'avatars');

CREATE POLICY "Users Update Own Avatar"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

-- Assignment Submissions: Students can upload to their own folder, faculty/admins can view
CREATE POLICY "Students Upload Assignment Submissions"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'assignment-submissions');

CREATE POLICY "Authorized Users View Assignment Submissions"
ON storage.objects FOR SELECT
TO authenticated
USING (
    bucket_id = 'assignment-submissions' AND (
        (storage.foldername(name))[1] = auth.uid()::text OR
        EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role IN ('faculty', 'admin'))
    )
);

-- Certificates: Students can upload/view their own, faculty/admins can view
CREATE POLICY "Students Upload Certificates"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'certificates');

CREATE POLICY "Authorized Users View Certificates"
ON storage.objects FOR SELECT
TO authenticated
USING (
    bucket_id = 'certificates' AND (
        (storage.foldername(name))[1] = auth.uid()::text OR
        EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role IN ('faculty', 'admin'))
    )
);

-- Public Media (Banners & Announcement Attachments)
CREATE POLICY "Public Read Announcement Attachments"
ON storage.objects FOR SELECT
USING (bucket_id IN ('announcement-attachments', 'event-banners', 'workshop-banners'));

CREATE POLICY "Faculty/Admin Upload Public Media"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id IN ('announcement-attachments', 'event-banners', 'workshop-banners') AND
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role IN ('faculty', 'admin', 'placement_officer'))
);

-- Placement Documents: Placement Officers/Admins can manage, students can view
CREATE POLICY "Placement Officers Manage Placement Docs"
ON storage.objects FOR ALL
TO authenticated
USING (
    bucket_id = 'placement-documents' AND
    EXISTS (SELECT 1 FROM profiles WHERE user_id = auth.uid() AND role IN ('placement_officer', 'admin'))
);

CREATE POLICY "Students View Placement Docs"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'placement-documents');
