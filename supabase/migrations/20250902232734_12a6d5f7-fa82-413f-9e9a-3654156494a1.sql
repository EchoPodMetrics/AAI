-- Add the missing "Base Plan" that's referenced in the UI
INSERT INTO subscription_plans (name, description, total_monthly_price, currency, features, is_active, billing_interval, stripe_price_id) VALUES
('Base Plan', 'Starter plan with core dating features', 599, 'USD', 
'["All Free features", "Extended matching", "Basic AI assistance", "Enhanced messaging", "Profile insights", "Basic support"]', 
true, 'month', NULL);