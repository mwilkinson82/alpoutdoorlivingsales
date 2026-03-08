
-- Enable pg_cron and pg_net extensions
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- Drip email templates table
CREATE TABLE public.drip_emails (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  step integer NOT NULL UNIQUE,
  delay_days integer NOT NULL,
  subject text NOT NULL,
  body_html text NOT NULL DEFAULT '',
  is_active boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.drip_emails ENABLE ROW LEVEL SECURITY;

-- Drip sends log table
CREATE TABLE public.drip_sends (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lead_id uuid NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  drip_email_id uuid NOT NULL REFERENCES public.drip_emails(id) ON DELETE CASCADE,
  step integer NOT NULL,
  sent_at timestamptz NOT NULL DEFAULT now(),
  resend_id text,
  status text NOT NULL DEFAULT 'sent',
  error_message text,
  UNIQUE(lead_id, drip_email_id)
);

ALTER TABLE public.drip_sends ENABLE ROW LEVEL SECURITY;

-- No public RLS policies - all access via service role in edge functions
