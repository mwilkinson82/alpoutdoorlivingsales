ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS email_delivered boolean NOT NULL DEFAULT false;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS resend_id text;
ALTER TABLE public.leads ADD COLUMN IF NOT EXISTS delivered_at timestamp with time zone;