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

-- Create RLS policy for user request counters
CREATE POLICY "own-counter"
ON public.user_request_counters
FOR ALL
TO authenticated
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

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
       true, 1);
  END IF;
END $$;

-- Update sort orders to position Base correctly
UPDATE public.subscription_plans SET sort_order = 1 WHERE name = 'Base';
UPDATE public.subscription_plans SET sort_order = 2 WHERE name = 'Pay-As-You-Go';
UPDATE public.subscription_plans SET sort_order = 3 WHERE name = 'Essential';
UPDATE public.subscription_plans SET sort_order = 4 WHERE name = 'Premium';
UPDATE public.subscription_plans SET sort_order = 5 WHERE name = 'Elite';