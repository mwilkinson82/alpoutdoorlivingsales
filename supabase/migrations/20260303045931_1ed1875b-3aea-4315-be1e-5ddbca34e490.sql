
-- Create a private storage bucket for course resources
INSERT INTO storage.buckets (id, name, public)
VALUES ('course-resources', 'course-resources', false);

-- Only users who purchased the course can download files
CREATE POLICY "Purchasers can download course resources"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'course-resources'
  AND EXISTS (
    SELECT 1 FROM public.user_purchases
    WHERE user_purchases.user_id = auth.uid()
      AND user_purchases.course_id::text = (storage.foldername(name))[1]
  )
);

-- Allow service role to upload (for admin uploads)
CREATE POLICY "Service role can upload course resources"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'course-resources');
