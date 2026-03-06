UPDATE storage.buckets SET public = true WHERE id = 'course-resources';

-- Allow public read access to all files in course-resources
CREATE POLICY "Public read access for course-resources"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'course-resources');