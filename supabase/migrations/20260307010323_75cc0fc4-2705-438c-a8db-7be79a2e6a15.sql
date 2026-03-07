-- Create a private bucket for proposal kit templates
INSERT INTO storage.buckets (id, name, public)
VALUES ('proposal-kit', 'proposal-kit', false)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to download proposal kit files
CREATE POLICY "Authenticated users can download proposal kit files"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'proposal-kit');