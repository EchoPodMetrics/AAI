-- Add metering columns to subscription_plans table
ALTER TABLE public.subscription_plans
  ADD COLUMN IF NOT EXISTS included_requests_per_month int DEFAULT 0,
  ADD COLUMN IF NOT EXISTS overage_price_cents int DEFAULT 0;

-- Create user request counters table for monthly tracking
CREATE TABLE IF NOT EXISTS public.user_request_counters (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  period_start date NOT NULL DEFAULT date_trunc('month', now()),
  used_requests int NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS on user_request_counters
ALTER TABLE public.user_request_counters ENABLE ROW LEVEL SECURITY;

-- Drop existing policy if it exists
DROP POLICY IF EXISTS "own-counter" ON public.user_request_counters;

-- Create RLS policy for user request counters
CREATE POLICY "own-counter"
ON public.user_request_counters
FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Insert the Base plan (check if exists first)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.subscription_plans WHERE name = 'Base') THEN
    INSERT INTO public.subscription_plans 
      (name, description, currency, total_monthly_price, total_monthly_price_cents,
       per_request_price_cents, included_requests_per_month, overage_price_cents,
       features, is_active, sort_order)
    VALUES
      ('Base',
       'Kickstart your journey. Includes 1 request monthly, then $1 per request.',
       'USD', 5, 500, 100, 1, 100,
       '["1 included request/month","Profile tips","Basic matching","Email support"]',
       true, 0);
  ELSE
    UPDATE public.subscription_plans 
    SET total_monthly_price = 5,
        total_monthly_price_cents = 500,
        per_request_price_cents = 100,
        included_requests_per_month = 1,
        overage_price_cents = 100,
        description = 'Kickstart your journey. Includes 1 request monthly, then $1 per request.',
        features = '["1 included request/month","Profile tips","Basic matching","Email support"]',
        is_active = true,
        sort_order = 0,
        updated_at = now()
    WHERE name = 'Base';
  END IF;
END $$;

-- Update sort orders to position Base correctly
UPDATE public.subscription_plans SET sort_order = 1 WHERE name = 'Base';
UPDATE public.subscription_plans SET sort_order = 2 WHERE name = 'Pay-As-You-Go';
UPDATE public.subscription_plans SET sort_order = 3 WHERE name = 'Essential';
UPDATE public.subscription_plans SET sort_order = 4 WHERE name = 'Premium';
UPDATE public.subscription_plans SET sort_order = 5 WHERE name = 'Elite';

-- Create function to check and debit requests with metering
CREATE OR REPLACE FUNCTION public.check_and_debit_request(p_user_id uuid)
RETURNS TABLE(allowed boolean, needs_payg boolean, reason text) 
LANGUAGE plpgsql 
SECURITY DEFINER 
AS $$
DECLARE
  v_plan record;
  v_ctr  public.user_request_counters%rowtype;
  v_now_month date := date_trunc('month', now());
  v_used int;
BEGIN
  -- Find active subscription plan
  SELECT sp.name, sp.included_requests_per_month, sp.overage_price_cents
  INTO v_plan
  FROM public.user_subscriptions us
  JOIN public.subscription_plans sp ON sp.name = us.plan_tier AND sp.is_active
  WHERE us.user_id = p_user_id AND us.status = 'active'
  ORDER BY us.updated_at DESC LIMIT 1;

  IF v_plan IS NULL THEN
    -- No subscription (Free or PAYG only) → no included requests
    v_plan := (name := 'Free', included_requests_per_month := 0, overage_price_cents := 100);
  END IF;

  -- Get or reset monthly counter
  SELECT * INTO v_ctr FROM public.user_request_counters WHERE user_id = p_user_id;
  
  IF NOT FOUND THEN
    INSERT INTO public.user_request_counters(user_id, period_start, used_requests)
    VALUES (p_user_id, v_now_month, 0)
    RETURNING * INTO v_ctr;
  ELSIF v_ctr.period_start <> v_now_month THEN
    UPDATE public.user_request_counters
      SET period_start = v_now_month, used_requests = 0, updated_at = now()
    WHERE user_id = p_user_id
    RETURNING * INTO v_ctr;
  END IF;

  v_used := v_ctr.used_requests;

  IF v_used < COALESCE(v_plan.included_requests_per_month, 0) THEN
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

-- Create table for PAYG payments auditing
CREATE TABLE IF NOT EXISTS public.payg_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id),
  paypal_order_id text,
  paypal_payment_id text,
  amount_cents int NOT NULL DEFAULT 100,
  currency text DEFAULT 'USD',
  status text DEFAULT 'completed',
  created_at timestamptz DEFAULT now()
);

-- Enable RLS on payg_payments
ALTER TABLE public.payg_payments ENABLE ROW LEVEL SECURITY;

-- Create RLS policy for payg_payments
CREATE POLICY "own-payg-payments"
ON public.payg_payments
FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);