-- Create function to check and debit requests with metering
CREATE OR REPLACE FUNCTION public.check_and_debit_request(p_user_id uuid)
RETURNS TABLE(allowed boolean, needs_payg boolean, reason text) 
LANGUAGE plpgsql 
SECURITY DEFINER 
SET search_path TO 'public'
AS $$
DECLARE
  v_plan_name text;
  v_included_requests int := 0;
  v_overage_price int := 100;
  v_ctr_record record;
  v_now_month date := date_trunc('month', now());
  v_used int;
BEGIN
  -- Find active subscription plan
  SELECT sp.name, sp.included_requests_per_month, sp.overage_price_cents
  INTO v_plan_name, v_included_requests, v_overage_price
  FROM public.user_subscriptions us
  JOIN public.subscription_plans sp ON sp.name = us.plan_tier AND sp.is_active
  WHERE us.user_id = p_user_id AND us.status = 'active'
  ORDER BY us.updated_at DESC LIMIT 1;

  -- Default to Free if no subscription found
  IF v_plan_name IS NULL THEN
    v_plan_name := 'Free';
    v_included_requests := 0;
    v_overage_price := 100;
  END IF;

  -- Get or reset monthly counter
  SELECT * INTO v_ctr_record FROM public.user_request_counters WHERE user_id = p_user_id;
  
  IF NOT FOUND THEN
    INSERT INTO public.user_request_counters(user_id, period_start, used_requests)
    VALUES (p_user_id, v_now_month, 0)
    RETURNING * INTO v_ctr_record;
  ELSIF v_ctr_record.period_start <> v_now_month THEN
    UPDATE public.user_request_counters
      SET period_start = v_now_month, used_requests = 0, updated_at = now()
    WHERE user_id = p_user_id
    RETURNING * INTO v_ctr_record;
  END IF;

  v_used := v_ctr_record.used_requests;

  IF v_used < COALESCE(v_included_requests, 0) THEN
    -- Within included quota
    UPDATE public.user_request_counters
      SET used_requests = used_requests + 1, updated_at = now()
    WHERE user_id = p_user_id;
    RETURN QUERY SELECT true, false, 'within included quota'::text;
  ELSE
    -- Included exhausted → require $1 PAYG
    RETURN QUERY SELECT false, true, 'requires pay-as-you-go payment'::text;
  END IF;
END $$;