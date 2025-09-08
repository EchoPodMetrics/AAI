-- Update existing plans with the correct pricing structure 
-- Update Essential Concierge plan
UPDATE public.subscription_plans 
SET 
  description = 'Perfect for getting started with AI assistance',
  total_monthly_price = 19,
  total_monthly_price_cents = 1900,
  features = '["20 daily requests", "Basic AI personas", "Standard support"]',
  sort_order = 1,
  updated_at = now()
WHERE name = 'Essential Concierge';

-- Update Premium plan 
UPDATE public.subscription_plans 
SET 
  description = 'Most popular plan with enhanced features',
  total_monthly_price = 49,
  total_monthly_price_cents = 4900,
  features = '["100 daily requests", "Premium AI personas", "Priority support", "Advanced matching"]',
  sort_order = 2,
  updated_at = now()
WHERE name = 'Premium';

-- Update Elite Concierge plan
UPDATE public.subscription_plans 
SET 
  description = 'Ultimate experience with unlimited access',
  total_monthly_price = 199,
  total_monthly_price_cents = 19900,
  features = '["300 daily requests", "Elite AI personas", "24/7 VIP support", "Platinum features", "Custom personas"]',
  sort_order = 3,
  updated_at = now()
WHERE name = 'Elite Concierge';