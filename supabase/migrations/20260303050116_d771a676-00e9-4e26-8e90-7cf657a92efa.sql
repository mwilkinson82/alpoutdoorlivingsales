
-- Drop the overly permissive INSERT policy; service_role bypasses RLS so no policy needed
DROP POLICY "Service role can upload course resources" ON storage.objects;
