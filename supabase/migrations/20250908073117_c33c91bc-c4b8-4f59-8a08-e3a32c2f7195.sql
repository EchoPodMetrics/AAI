-- Secure system_integrations_health by removing public-wide access and restricting reads to admins only

-- Drop overly-permissive policies if they exist
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname='public' AND tablename='system_integrations_health' 
      AND policyname='Service role can manage system integrations health'
  ) THEN
    EXECUTE 'DROP POLICY "Service role can manage system integrations health" ON public.system_integrations_health';
  END IF;
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname='public' AND tablename='system_integrations_health' 
      AND policyname='Admin only access to system integrations health'
  ) THEN
    EXECUTE 'DROP POLICY "Admin only access to system integrations health" ON public.system_integrations_health';
  END IF;
END $$;

-- Ensure RLS is enabled
ALTER TABLE public.system_integrations_health ENABLE ROW LEVEL SECURITY;

-- Allow full access for backend service role only (bypasses app user restrictions)
CREATE POLICY service_role_system_integrations_health_all
ON public.system_integrations_health
AS PERMISSIVE
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- Admins can read (SELECT) via PostgREST as authenticated users
CREATE POLICY admin_read_system_integrations_health
ON public.system_integrations_health
AS PERMISSIVE
FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));