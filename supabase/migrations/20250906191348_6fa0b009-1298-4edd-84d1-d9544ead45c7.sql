-- Update subscription_plans with proper pricing and new plans
INSERT INTO public.subscription_plans (name, description, total_monthly_price_cents, currency, features, is_active, sort_order)
VALUES 
  ('Essential Concierge', 'Perfect for getting started with AI assistance', 1900, 'USD', '["20 daily requests", "Basic AI personas", "Standard support"]', true, 1),
  ('Premium', 'Most popular plan with enhanced features', 4900, 'USD', '["100 daily requests", "Premium AI personas", "Priority support", "Advanced matching"]', true, 2),
  ('Elite Concierge', 'Ultimate experience with unlimited access', 19900, 'USD', '["300 daily requests", "Elite AI personas", "24/7 VIP support", "Platinum features", "Custom personas"]', true, 3)
ON CONFLICT (name) 
DO UPDATE SET 
  total_monthly_price_cents = EXCLUDED.total_monthly_price_cents,
  description = EXCLUDED.description,
  features = EXCLUDED.features,
  is_active = EXCLUDED.is_active,
  sort_order = EXCLUDED.sort_order,
  updated_at = now();