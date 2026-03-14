-- Explicitly deny client access to pending_purchases while keeping RLS lint-clean
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'pending_purchases'
      AND policyname = 'No client access to pending purchases'
  ) THEN
    CREATE POLICY "No client access to pending purchases"
      ON public.pending_purchases
      FOR ALL
      TO anon, authenticated
      USING (false)
      WITH CHECK (false);
  END IF;
END $$;