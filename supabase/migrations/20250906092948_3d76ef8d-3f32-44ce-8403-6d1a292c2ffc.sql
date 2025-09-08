-- Add new columns for cents-based pricing
ALTER TABLE public.subscription_plans
ADD COLUMN IF NOT EXISTS total_monthly_price_cents INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS per_request_price_cents INTEGER DEFAULT 0;

-- Update currency to AUD (currently shows as USD in some places)
UPDATE public.subscription_plans 
SET currency = 'AUD' 
WHERE currency = 'USD' OR currency IS NULL;

-- Migrate existing dollar values to cents
-- Rule: if total_monthly_price < 1000, treat as dollars and multiply by 100
UPDATE public.subscription_plans
SET total_monthly_price_cents = (total_monthly_price * 100)::INTEGER
WHERE total_monthly_price IS NOT NULL
  AND total_monthly_price_cents = 0
  AND total_monthly_price < 1000;

-- Set Pay-As-You-Go per-request price to A$1.00 (100 cents)
UPDATE public.subscription_plans
SET per_request_price_cents = 100
WHERE LOWER(name) LIKE '%pay-as-you-go%' AND per_request_price_cents = 0;

-- Clean up hardcoded prices in features for Pay-As-You-Go
UPDATE public.subscription_plans
SET features = jsonb_set(
  features,
  '{0}',
  '"AI-powered conversation starters"'::jsonb
)
WHERE LOWER(name) LIKE '%pay-as-you-go%'
  AND features->0::text LIKE '%$1.50%';

-- Add preferred_currency column to profiles for user preference persistence
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS preferred_currency TEXT DEFAULT 'AUD';