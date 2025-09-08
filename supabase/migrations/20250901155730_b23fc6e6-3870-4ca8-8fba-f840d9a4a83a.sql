-- Add a $21.99 "Starter Concierge" subscription plan
INSERT INTO subscription_plans (
  name,
  description,
  base_price,
  total_monthly_price,
  concierge_addon_price,
  features,
  is_active
) VALUES (
  'Starter Concierge',
  'Dipping your toe in the pool - perfect for cautious beginners',
  21.99,
  21.99,
  0.00,
  ARRAY[
    '15 requests per month',
    'AI concierge personality selection',
    'Basic relationship guidance',
    'Profile improvement tips',
    'Simple conversation starters',
    'Weekly dating insights',
    'Community access',
    'Email support within 24 hours'
  ],
  true
);