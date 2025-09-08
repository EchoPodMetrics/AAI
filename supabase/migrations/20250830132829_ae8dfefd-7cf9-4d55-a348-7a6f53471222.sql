-- Update subscription plans with correct AUD pricing
UPDATE subscription_plans SET 
  total_monthly_price = 1.50,
  description = '$1.50 AUD per request - pay only for what you use',
  features = '["$1.50 AUD per request", "No monthly commitment", "Access to all personality types", "Basic relationship guidance", "Flexible usage patterns"]'::jsonb
WHERE name = 'Pay-As-You-Go';

UPDATE subscription_plans SET 
  total_monthly_price = 5.00,
  description = 'Perfect entry point - 5 requests included',
  features = '["5 requests per month", "Basic AI concierge support", "Profile setup guidance", "Simple match suggestions", "Email support"]'::jsonb
WHERE name = 'Base Plan';

UPDATE subscription_plans SET 
  total_monthly_price = 43.00,
  description = 'Perfect for regular guidance seekers',
  features = '["50 requests per month (~1.6 daily)", "Advanced relationship coaching", "Profile optimization advice", "Match conversation starters", "Emotional support & validation", "Dating anxiety management"]'::jsonb
WHERE name = 'Essential Concierge';

UPDATE subscription_plans SET 
  total_monthly_price = 118.00,
  description = 'Ideal for active daters needing strategic support',
  features = '["150 requests per month (~5 daily)", "Advanced dating strategy planning", "Conflict resolution coaching", "Date planning assistance", "Priority response times (under 2 minutes)", "Pre-date confidence building", "Post-date analysis & next steps"]'::jsonb
WHERE name = 'Premium Concierge';

UPDATE subscription_plans SET 
  total_monthly_price = 223.00,
  description = 'Complete relationship counseling & life coaching',
  features = '["Unlimited requests", "24/7 availability", "Personal relationship counseling", "Crisis intervention support", "Custom date experiences planning", "Weekly relationship health check-ins", "Family dynamics advice", "Career impact on dating guidance"]'::jsonb
WHERE name = 'Elite Concierge';

UPDATE subscription_plans SET 
  total_monthly_price = 448.00,
  description = 'Ultimate life & relationship transformation',
  features = '["Everything in Elite +", "Video/voice consultation requests", "Real-time date coaching (text during dates)", "Professional matchmaker insights", "Family/friends relationship advice", "Life coaching beyond dating", "Financial planning for relationships", "Long-term life partnership strategy", "Therapy-level emotional support"]'::jsonb
WHERE name = 'Platinum Concierge';