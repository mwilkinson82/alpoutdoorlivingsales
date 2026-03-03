
CREATE TABLE public.advisory_applications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  full_name TEXT NOT NULL,
  company_name TEXT NOT NULL,
  annual_revenue TEXT NOT NULL,
  biggest_challenge TEXT NOT NULL,
  already_tried TEXT NOT NULL,
  service_applying_for TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.advisory_applications ENABLE ROW LEVEL SECURITY;

-- Anyone can submit an application (lead-gen form)
CREATE POLICY "Anyone can insert applications"
ON public.advisory_applications
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

-- Only service role can read applications (no public SELECT)
