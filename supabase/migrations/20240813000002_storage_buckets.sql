-- Storage buckets and policies

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('avatars', 'avatars', true, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('invitation-covers', 'invitation-covers', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('invitation-templates', 'invitation-templates', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('galleries', 'galleries', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('categories', 'categories', true, 2097152, ARRAY['image/jpeg', 'image/png', 'image/webp']),
  ('website-assets', 'website-assets', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'])
ON CONFLICT (id) DO NOTHING;

-- Public read for all buckets
CREATE POLICY "Public read avatars" ON storage.objects
  FOR SELECT USING (bucket_id = 'avatars');
CREATE POLICY "Public read invitation-covers" ON storage.objects
  FOR SELECT USING (bucket_id = 'invitation-covers');
CREATE POLICY "Public read invitation-templates" ON storage.objects
  FOR SELECT USING (bucket_id = 'invitation-templates');
CREATE POLICY "Public read galleries" ON storage.objects
  FOR SELECT USING (bucket_id = 'galleries');
CREATE POLICY "Public read categories" ON storage.objects
  FOR SELECT USING (bucket_id = 'categories');
CREATE POLICY "Public read website-assets" ON storage.objects
  FOR SELECT USING (bucket_id = 'website-assets');

-- Authenticated users can upload to their folders
CREATE POLICY "Users upload avatars" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'avatars' AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
CREATE POLICY "Users update own avatars" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'avatars' AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
CREATE POLICY "Users delete own avatars" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'avatars' AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

CREATE POLICY "Users upload invitation covers" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'invitation-covers' AND auth.role() = 'authenticated'
  );
CREATE POLICY "Users manage invitation covers" ON storage.objects
  FOR ALL USING (
    bucket_id = 'invitation-covers' AND auth.role() = 'authenticated'
  );

CREATE POLICY "Users upload galleries" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'galleries' AND auth.role() = 'authenticated'
  );
CREATE POLICY "Users manage galleries" ON storage.objects
  FOR ALL USING (
    bucket_id = 'galleries' AND auth.role() = 'authenticated'
  );

CREATE POLICY "Admins upload templates" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id IN ('invitation-templates', 'categories', 'website-assets')
    AND auth.role() = 'authenticated'
  );
CREATE POLICY "Admins manage admin assets" ON storage.objects
  FOR ALL USING (
    bucket_id IN ('invitation-templates', 'categories', 'website-assets')
    AND auth.role() = 'authenticated'
  );
