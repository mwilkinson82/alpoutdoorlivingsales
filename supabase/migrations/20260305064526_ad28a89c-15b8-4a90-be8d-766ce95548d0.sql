
CREATE OR REPLACE FUNCTION public.nextval_certificate_seq()
RETURNS bigint
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT nextval('public.certificate_number_seq');
$$;
