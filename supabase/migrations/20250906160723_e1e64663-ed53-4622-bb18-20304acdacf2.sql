-- 1) Ensure columns exist (safe to re-run)
ALTER TABLE public.subscription_plans
  ADD COLUMN IF NOT EXISTS description text,
  ADD COLUMN IF NOT EXISTS features jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS billing_interval text DEFAULT 'month',
  ADD COLUMN IF NOT EXISTS total_monthly_price_cents integer,
  ADD COLUMN IF NOT EXISTS per_request_price_cents integer;

-- 2) Normalize currency to USD (all prices are in USD cents)
UPDATE public.subscription_plans
SET currency = 'USD'
WHERE currency IS DISTINCT FROM 'USD';

-- 3) Add descriptions and features for each tier
UPDATE public.subscription_plans
SET description = 'Start your dating journey with essential tools.',
    features = jsonb_build_array(
      'Profile setup assistant',
      'Basic matching algorithm',
      'Standard support'
    )
WHERE name IN ('Free', 'Base Plan') AND is_active = true AND (description IS NULL OR features IS NULL);

UPDATE public.subscription_plans
SET description = 'Enhanced matching with AI concierge guidance.',
    features = jsonb_build_array(
      'Priority matching boost',
      'AI dating coach access',
      'Photo optimization tips',
      'Conversation starters',
      'Weekly match insights'
    )
WHERE name IN ('Essential', 'Essential Concierge') AND is_active = true AND (description IS NULL OR features IS NULL);

UPDATE public.subscription_plans
SET description = 'Advanced tools for serious daters.',
    features = jsonb_build_array(
      'Premium matching algorithm',
      'Unlimited AI concierge sessions',
      'Advanced profile analytics',
      'Compatibility deep-dive reports',
      'Priority customer support',
      'Exclusive events access'
    )
WHERE name IN ('Premium', 'Premium Concierge') AND is_active = true AND (description IS NULL OR features IS NULL);

UPDATE public.subscription_plans
SET description = 'Elite experience with white-glove service.',
    features = jsonb_build_array(
      'Elite spotlight placement',
      'Personal dating strategist',
      'Custom match curation',
      'VIP events & experiences',
      '24/7 priority support',
      'Success coaching sessions',
      'Advanced verification badges'
    )
WHERE name IN ('Elite', 'Elite Concierge', 'Platinum', 'Platinum Concierge') AND is_active = true AND (description IS NULL OR features IS NULL);

-- 4) Set Pay-As-You-Go per-request pricing ($1.00 = 100 cents)
UPDATE public.subscription_plans
SET per_request_price_cents = 100,
    description = 'Pay only for what you use - perfect for casual daters.',
    features = jsonb_build_array(
      'No monthly commitment',
      'Pay per AI conversation',
      'Full profile access',
      'Basic matching included'
    )
WHERE name ILIKE '%pay-as-you-go%' AND is_active = true;