-- Clean up subscription plans to keep only production-ready plans
UPDATE subscription_plans SET is_active = false 
WHERE name NOT IN ('Free', 'Pay-As-You-Go', 'Essential Concierge', 'Premium', 'Elite Concierge');

-- Update the correct pricing for production plans
UPDATE subscription_plans 
SET 
  total_monthly_price_cents = 1900,
  description = 'AI Dating Coach with personalized advice and conversation starters',
  features = '["AI Dating Coach", "Conversation Starters", "Profile Optimization", "Basic Analytics", "Email Support"]'::jsonb
WHERE name = 'Essential Concierge' AND is_active = true;

UPDATE subscription_plans 
SET 
  total_monthly_price_cents = 4900,
  description = 'Everything in Essential plus advanced matching and priority support',
  features = '["Everything in Essential", "Advanced Matching", "Unlimited Messages", "Priority Support", "Weekly Reports"]'::jsonb
WHERE name = 'Premium' AND is_active = true;

UPDATE subscription_plans 
SET 
  total_monthly_price_cents = 19900,
  description = 'Premium concierge service with full dating management',
  features = '["Everything in Premium", "Personal Dating Manager", "Custom Strategies", "24/7 VIP Support", "Success Guarantee"]'::jsonb
WHERE name = 'Elite Concierge' AND is_active = true;