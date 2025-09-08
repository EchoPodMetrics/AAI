-- Add AI Character Concierge $2/month charge to Base Plan features
UPDATE subscription_plans
SET features = '["All Free features", "Unlimited $2 pay-as-you-go requests", "AI Character Concierge $2 Per Month Charge", "Priority matching", "Advanced messaging"]'
WHERE name = 'Base Plan';