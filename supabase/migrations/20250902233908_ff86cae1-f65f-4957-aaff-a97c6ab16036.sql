-- Fix pricing structure and remove duplicates
-- First, delete all existing plans to clean up
DELETE FROM subscription_plans;

-- Insert the correct subscription plans with proper pricing
INSERT INTO subscription_plans (name, description, total_monthly_price, features, currency, billing_interval, is_active) VALUES
('Free', 'Get started with basic features', 0, '["Basic matching", "Basic messaging", "Profile creation", "Photo uploads"]', 'USD', 'month', true),
('Pay-As-You-Go', 'Pay only for what you use', 200, '["All Free features", "$2 per concierge request", "No monthly commitment", "Full feature access per request"]', 'USD', 'per_request', true),
('Base Plan', 'Best for light users', 500, '["All Free features", "Unlimited $2 pay-as-you-go requests", "Priority matching", "Advanced messaging"]', 'USD', 'month', true),
('Essential', 'Great for regular users', 1500, '["All Base Plan features", "Daily AI matches", "Profile optimization", "Enhanced search filters"]', 'USD', 'month', true),
('Premium', 'Perfect for serious daters', 2500, '["All Essential features", "Concierge dating coach", "Advanced AI insights", "Priority support"]', 'USD', 'month', true),
('Elite', 'Premium experience', 5000, '["All Premium features", "Personal matchmaker", "VIP profile placement", "Exclusive events access"]', 'USD', 'month', true),
('Platinum', 'Ultimate luxury experience', 10000, '["All Elite features", "White-glove service", "Custom matching criteria", "Dedicated relationship advisor"]', 'USD', 'month', true),
('Essential Concierge', 'AI-powered dating assistant', 1999, '["All Essential features", "Dedicated AI concierge", "24/7 dating support", "Personalized coaching"]', 'USD', 'month', true),
('Premium Concierge', 'Advanced concierge services', 3999, '["All Premium features", "Premium AI concierge", "Advanced relationship insights", "Priority concierge response"]', 'USD', 'month', true),
('Elite Concierge', 'Elite concierge experience', 7999, '["All Elite features", "Elite AI concierge", "Luxury dating experiences", "VIP concierge access"]', 'USD', 'month', true),
('Platinum Concierge', 'Ultimate concierge luxury', 15999, '["All Platinum features", "Platinum AI concierge", "Ultimate luxury service", "Personal relationship manager"]', 'USD', 'month', true);