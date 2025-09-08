-- Strengthen financial data access by removing direct SELECT and exposing secure RPCs

-- 1) Create secure RPC for pending concierge charges
CREATE OR REPLACE FUNCTION public.get_pending_concierge_charges(
  p_start DATE DEFAULT CURRENT_DATE,
  p_end DATE DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  id UUID,
  charge_amount NUMERIC,
  payment_status TEXT,
  charged_at TIMESTAMPTZ
)
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT id, charge_amount, payment_status, charged_at
  FROM public.concierge_request_charges
  WHERE user_id = auth.uid()
    AND payment_status = 'pending'
    AND charged_at >= (p_start::timestamptz)
    AND charged_at < (p_end::timestamptz + interval '1 day')
  ORDER BY charged_at ASC;
$$;

REVOKE ALL ON FUNCTION public.get_pending_concierge_charges(DATE, DATE) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_pending_concierge_charges(DATE, DATE) TO authenticated;

-- Remove direct SELECT policy on concierge_request_charges (use RPC only)
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
      AND tablename = 'concierge_request_charges' 
      AND policyname = 'Users can view their own request charges'
  ) THEN
    DROP POLICY "Users can view their own request charges" ON public.concierge_request_charges;
  END IF;
END $$;

-- 2) Create secure RPC for daily charges summary
CREATE OR REPLACE FUNCTION public.get_daily_charges_summary(
  p_date DATE DEFAULT CURRENT_DATE
)
RETURNS TABLE (
  service_count INTEGER,
  total_concierge_tips NUMERIC,
  total_venue_costs NUMERIC,
  payment_status TEXT,
  charge_date DATE
)
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT service_count, total_concierge_tips, total_venue_costs, payment_status, charge_date
  FROM public.daily_charges
  WHERE user_id = auth.uid()
    AND charge_date = p_date
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.get_daily_charges_summary(DATE) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_daily_charges_summary(DATE) TO authenticated;

-- Remove direct SELECT policy on daily_charges (use RPC only)
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
      AND tablename = 'daily_charges' 
      AND policyname = 'Users can view their own daily charges'
  ) THEN
    DROP POLICY "Users can view their own daily charges" ON public.daily_charges;
  END IF;
END $$;

-- 3) Segregate sensitive fields into service-role-only table
CREATE TABLE IF NOT EXISTS public.daily_charges_secure (
  daily_charge_id UUID PRIMARY KEY REFERENCES public.daily_charges(id) ON DELETE CASCADE,
  payment_reference TEXT,
  payment_method TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.daily_charges_secure ENABLE ROW LEVEL SECURITY;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='daily_charges_secure' AND policyname='service_role_select_daily_charges_secure'
  ) THEN
    CREATE POLICY "service_role_select_daily_charges_secure" ON public.daily_charges_secure FOR SELECT USING (auth.role() = 'service_role');
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='daily_charges_secure' AND policyname='service_role_insert_daily_charges_secure'
  ) THEN
    CREATE POLICY "service_role_insert_daily_charges_secure" ON public.daily_charges_secure FOR INSERT WITH CHECK (auth.role() = 'service_role');
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='daily_charges_secure' AND policyname='service_role_update_daily_charges_secure'
  ) THEN
    CREATE POLICY "service_role_update_daily_charges_secure" ON public.daily_charges_secure FOR UPDATE USING (auth.role() = 'service_role');
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='daily_charges_secure' AND policyname='service_role_delete_daily_charges_secure'
  ) THEN
    CREATE POLICY "service_role_delete_daily_charges_secure" ON public.daily_charges_secure FOR DELETE USING (auth.role() = 'service_role');
  END IF;
END $$;

-- Migrate sensitive data into secure table
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema='public' AND table_name='daily_charges' AND column_name='payment_reference'
  ) THEN
    INSERT INTO public.daily_charges_secure (daily_charge_id, payment_reference, payment_method, created_at)
    SELECT id, payment_reference, payment_method, now()
    FROM public.daily_charges
    WHERE payment_reference IS NOT NULL OR payment_method IS NOT NULL
    ON CONFLICT (daily_charge_id) DO NOTHING;

    -- Drop plaintext columns
    ALTER TABLE public.daily_charges DROP COLUMN payment_reference;
    ALTER TABLE public.daily_charges DROP COLUMN payment_method;
  END IF;
END $$;