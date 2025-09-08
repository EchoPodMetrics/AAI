-- Tighten RLS on financial tables to prevent unauthorized access
-- concierge_request_charges: restrict write operations to service_role only
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
      AND tablename = 'concierge_request_charges' 
      AND policyname = 'Service role can manage request charges'
  ) THEN
    DROP POLICY "Service role can manage request charges" ON public.concierge_request_charges;
  END IF;
END $$;

-- Ensure RLS is enabled
ALTER TABLE public.concierge_request_charges ENABLE ROW LEVEL SECURITY;

-- Service role write policies
CREATE POLICY "service_role_insert_concierge_charges"
ON public.concierge_request_charges
FOR INSERT
WITH CHECK (auth.role() = 'service_role');

CREATE POLICY "service_role_update_concierge_charges"
ON public.concierge_request_charges
FOR UPDATE
USING (auth.role() = 'service_role');

CREATE POLICY "service_role_delete_concierge_charges"
ON public.concierge_request_charges
FOR DELETE
USING (auth.role() = 'service_role');

-- Keep existing SELECT for owners (already present):
-- Users can view their own request charges: USING (auth.uid() = user_id)


-- daily_charges: restrict write operations to service_role only
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
      AND tablename = 'daily_charges' 
      AND policyname = 'Service role can manage daily charges'
  ) THEN
    DROP POLICY "Service role can manage daily charges" ON public.daily_charges;
  END IF;
END $$;

ALTER TABLE public.daily_charges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "service_role_insert_daily_charges"
ON public.daily_charges
FOR INSERT
WITH CHECK (auth.role() = 'service_role');

CREATE POLICY "service_role_update_daily_charges"
ON public.daily_charges
FOR UPDATE
USING (auth.role() = 'service_role');

CREATE POLICY "service_role_delete_daily_charges"
ON public.daily_charges
FOR DELETE
USING (auth.role() = 'service_role');

-- Keep existing SELECT for owners (already present):
-- Users can view their own daily charges: USING (auth.uid() = user_id);
