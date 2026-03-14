-- Store guest purchases until an account exists
CREATE TABLE IF NOT EXISTS public.pending_purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  course_id uuid NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  stripe_payment_id text,
  checkout_session_id text NOT NULL,
  has_proposal_kit boolean NOT NULL DEFAULT false,
  has_live_qa boolean NOT NULL DEFAULT false,
  source text NOT NULL DEFAULT 'stripe',
  purchased_at timestamp with time zone NOT NULL DEFAULT now(),
  claimed_by_user_id uuid,
  claimed_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Idempotency + lookup performance
CREATE UNIQUE INDEX IF NOT EXISTS pending_purchases_checkout_session_key
  ON public.pending_purchases (checkout_session_id);

CREATE UNIQUE INDEX IF NOT EXISTS pending_purchases_stripe_payment_key
  ON public.pending_purchases (stripe_payment_id)
  WHERE stripe_payment_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS pending_purchases_email_unclaimed_idx
  ON public.pending_purchases (lower(email))
  WHERE claimed_by_user_id IS NULL;

ALTER TABLE public.pending_purchases ENABLE ROW LEVEL SECURITY;

-- Ensure users created after guest checkout automatically receive access
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, full_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', ''))
  ON CONFLICT (user_id) DO NOTHING;

  IF NEW.email IS NOT NULL THEN
    INSERT INTO public.user_purchases (user_id, course_id, stripe_payment_id, has_proposal_kit)
    SELECT
      NEW.id,
      pp.course_id,
      pp.stripe_payment_id,
      COALESCE(pp.has_proposal_kit, false)
    FROM public.pending_purchases pp
    WHERE lower(pp.email) = lower(NEW.email)
      AND pp.claimed_by_user_id IS NULL
    ON CONFLICT (user_id, course_id) DO UPDATE
    SET has_proposal_kit = public.user_purchases.has_proposal_kit OR EXCLUDED.has_proposal_kit,
        stripe_payment_id = COALESCE(public.user_purchases.stripe_payment_id, EXCLUDED.stripe_payment_id);

    UPDATE public.pending_purchases
    SET claimed_by_user_id = NEW.id,
        claimed_at = now()
    WHERE lower(email) = lower(NEW.email)
      AND claimed_by_user_id IS NULL;
  END IF;

  RETURN NEW;
END;
$$;