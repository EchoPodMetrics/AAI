-- Remove "Up to 5 matches per day" from Free plan features
UPDATE subscription_plans 
SET features = '["Basic matching", "Basic messaging", "Profile creation", "Photo uploads"]'
WHERE name = 'Free' AND total_monthly_price = 0;