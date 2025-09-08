-- Delete existing subscription plans to start fresh
DELETE FROM subscription_plans;

-- Insert complete subscription plan lineup with correct pricing (in cents)
INSERT INTO subscription_plans (name, description, total_monthly_price, currency, features, is_active, billing_interval, stripe_price_id) VALUES

-- Free Tier
('Free', 'Basic features to get started with dating', 0, 'USD', 
'["Basic matching", "Up to 5 matches per day", "Basic messaging", "Profile creation", "Photo uploads"]', 
true, 'month', NULL),

-- Pay-As-You-Go (Special pricing model)
('Pay-As-You-Go', 'Pay only for what you use - perfect for casual users', 200, 'USD', 
'["Pay per AI interaction", "All Free features", "Premium matching when used", "Priority support per request", "No monthly commitment"]', 
true, 'month', NULL),

-- Essential Plans
('Essential', 'Everything you need for serious dating', 999, 'USD', 
'["Advanced matching algorithm", "Unlimited matches", "Priority messaging", "Read receipts", "Advanced filters", "Profile optimization tips"]', 
true, 'month', NULL),

('Essential Concierge', 'Essential features plus AI dating assistant', 2999, 'USD', 
'["All Essential features", "AI dating concierge", "Profile review and optimization", "Conversation starters", "Dating strategy guidance", "Weekly progress reports"]', 
true, 'month', NULL),

-- Premium Plans  
('Premium', 'Enhanced features for dating success', 1999, 'USD', 
'["All Essential features", "Video chat capabilities", "Advanced search filters", "Personality compatibility insights", "Date planning assistance", "Priority customer support"]', 
true, 'month', NULL),

('Premium Concierge', 'Premium features with dedicated AI coach', 4999, 'USD', 
'["All Premium features", "Personal dating coach AI", "Custom dating strategies", "Real-time conversation coaching", "Date feedback and analysis", "24/7 AI support"]', 
true, 'month', NULL),

-- Elite Plans
('Elite', 'VIP treatment for serious relationship seekers', 3999, 'USD', 
'["All Premium features", "VIP profile highlighting", "Professional photo review", "Exclusive match pool", "Concierge date planning", "Success guarantee program"]', 
true, 'month', NULL),

('Elite Concierge', 'Ultimate dating experience with full AI support', 7999, 'USD', 
'["All Elite features", "Dedicated AI relationship advisor", "Complete profile management", "Professional dating coaching", "Date planning and booking", "Success coaching and tracking"]', 
true, 'month', NULL),

-- Platinum Plans (Ultra Premium)
('Platinum', 'The ultimate dating platform experience', 5999, 'USD', 
'["All Elite features", "White-glove profile creation", "Professional photography coordination", "Executive dating services", "Matchmaker consultation", "Unlimited premium features"]', 
true, 'month', NULL),

('Platinum Concierge', 'Luxury dating with full-service AI concierge', 9999, 'USD', 
'["All Platinum features", "Full-service AI concierge", "Complete relationship management", "Professional matchmaking assistance", "Luxury date planning", "Personal relationship success manager"]', 
true, 'month', NULL);