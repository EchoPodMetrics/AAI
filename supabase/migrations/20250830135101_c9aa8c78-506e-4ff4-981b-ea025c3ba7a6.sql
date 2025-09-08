-- Fix function search paths for security (Warning #1)
-- Update all functions to have explicit search_path set

-- Fix get_user_social_token_status function
CREATE OR REPLACE FUNCTION public.get_user_social_token_status()
RETURNS TABLE (
  platform TEXT,
  has_access_token BOOLEAN,
  last_rotated_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ
)
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT 
    t.platform,
    (t.access_token IS NOT NULL) AS has_access_token,
    t.last_rotated_at,
    t.updated_at,
    t.created_at
  FROM public.user_social_tokens t
  WHERE t.user_id = auth.uid();
$$;

-- Fix get_pending_concierge_charges function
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

-- Fix get_daily_charges_summary function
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