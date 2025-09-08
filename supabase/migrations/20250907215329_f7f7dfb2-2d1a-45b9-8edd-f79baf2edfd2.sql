-- 2.1 Add provider + PayPal fields to user_subscriptions (create table if not exists)
CREATE TABLE IF NOT EXISTS public.user_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  provider TEXT CHECK (provider IN ('paypal','stripe')) DEFAULT 'paypal',
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  paypal_subscription_id TEXT,
  paypal_plan_id TEXT,
  paypal_status TEXT,
  status TEXT DEFAULT 'active',
  plan_name TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Add PayPal fields to existing table if it exists
ALTER TABLE public.user_subscriptions 
  ADD COLUMN IF NOT EXISTS provider TEXT CHECK (provider IN ('paypal','stripe')) DEFAULT 'paypal',
  ADD COLUMN IF NOT EXISTS paypal_subscription_id TEXT,
  ADD COLUMN IF NOT EXISTS paypal_plan_id TEXT,
  ADD COLUMN IF NOT EXISTS paypal_status TEXT;

-- 2.2 Add PayPal plan ID to subscription_plans
ALTER TABLE public.subscription_plans
  ADD COLUMN IF NOT EXISTS paypal_plan_id TEXT;

-- 2.3 Enable RLS on user_subscriptions
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;

-- Create policies for user_subscriptions
DROP POLICY IF EXISTS "Users can view their own subscriptions" ON public.user_subscriptions;
CREATE POLICY "Users can view their own subscriptions" 
ON public.user_subscriptions FOR SELECT 
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Service role can manage all subscriptions" ON public.user_subscriptions;
CREATE POLICY "Service role can manage all subscriptions" 
ON public.user_subscriptions FOR ALL 
USING (true);

-- 2.4 Add missing subscription plans with total_monthly_price
INSERT INTO public.subscription_plans 
(name, description, features, currency, billing_interval, total_monthly_price, total_monthly_price_cents, per_request_price_cents, is_active, sort_order)
SELECT 'Platinum Concierge Premium', 
 'Ultimate luxury concierge with unlimited requests and VIP treatment',
 '["Unlimited AI requests","24/7 priority support","VIP concierge services","Premium matchmaking","Luxury date planning","Personal shopping","Travel concierge","Executive assistant"]'::jsonb,
 'USD', 'month', 299, 29900, 0, true, 4
WHERE NOT EXISTS (SELECT 1 FROM public.subscription_plans WHERE name = 'Platinum Concierge Premium');

INSERT INTO public.subscription_plans 
(name, description, features, currency, billing_interval, total_monthly_price, total_monthly_price_cents, per_request_price_cents, is_active, sort_order)
SELECT 'Business Elite', 
 'Professional networking and business dating focused plan',
 '["Professional networking","Executive matchmaking","Business event planning","LinkedIn integration","Career coaching","High-net-worth matching"]'::jsonb,
 'USD', 'month', 399, 39900, 0, true, 5
WHERE NOT EXISTS (SELECT 1 FROM public.subscription_plans WHERE name = 'Business Elite');