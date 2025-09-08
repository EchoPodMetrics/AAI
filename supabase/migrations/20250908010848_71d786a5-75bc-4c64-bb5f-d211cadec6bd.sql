-- Ensure sort orders are sequential and leave space for the new plan
UPDATE public.subscription_plans SET sort_order = 1 WHERE name = 'Free';
UPDATE public.subscription_plans SET sort_order = 2 WHERE name = 'Pay-As-You-Go';
UPDATE public.subscription_plans SET sort_order = 3 WHERE name = 'Essential Concierge';
UPDATE public.subscription_plans SET sort_order = 5 WHERE name = 'Premium Concierge';
UPDATE public.subscription_plans SET sort_order = 6 WHERE name = 'Elite Concierge';

-- Upsert the new "Perfect" plan at $29
INSERT INTO public.subscription_plans (
  name,
  description,
  currency,
  total_monthly_price,
  total_monthly_price_cents,
  per_request_price_cents,
  features,
  is_active,
  sort_order,
  created_at,
  updated_at
)
VALUES (
  'Perfect',
  'Balanced plan: everything in Essential plus smarter matching, longer chats, and priority email support.',
  'USD',
  29,
  2900,
  0,
  '[
     "Everything in Essential",
     "Smart Match (enhanced recommendations)",
     "Extended chat lengths",
     "Priority email support",
     "Weekly insights report"
   ]',
  true,
  4,
  now(),
  now()
)
ON CONFLICT (name) DO UPDATE
SET
  description = EXCLUDED.description,
  currency = EXCLUDED.currency,
  total_monthly_price = EXCLUDED.total_monthly_price,
  total_monthly_price_cents = EXCLUDED.total_monthly_price_cents,
  per_request_price_cents = EXCLUDED.per_request_price_cents,
  features = EXCLUDED.features,
  is_active = true,
  sort_order = 4,
  updated_at = now();