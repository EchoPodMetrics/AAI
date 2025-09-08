-- Recreate function with secure search_path to satisfy linter
CREATE OR REPLACE FUNCTION public.update_subscribers_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;