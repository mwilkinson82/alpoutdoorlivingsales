
CREATE TABLE public.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  source text NOT NULL DEFAULT 'unknown',
  utm_source text,
  utm_medium text,
  utm_campaign text,
  opted_in_at timestamp with time zone NOT NULL DEFAULT now(),
  converted boolean NOT NULL DEFAULT false
);

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert leads" ON public.leads
  FOR INSERT WITH CHECK (true);
