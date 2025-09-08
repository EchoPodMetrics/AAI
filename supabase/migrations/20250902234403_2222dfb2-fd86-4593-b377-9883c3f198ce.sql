-- Fix Pay-As-You-Go pricing structure
UPDATE subscription_plans 
SET 
  total_monthly_price = 500,
  features = '["All Free features", "$2 per concierge request", "$2 monthly AI persona cost", "No long-term commitment", "Full feature access"]',
  billing_interval = 'month'
WHERE name = 'Pay-As-You-Go';