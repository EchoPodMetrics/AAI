-- Update subscription plans with comprehensive concierge tiers
DELETE FROM subscription_plans;

INSERT INTO subscription_plans (name, description, base_price, concierge_addon_price, total_monthly_price, features, is_active) VALUES
('Pay-As-You-Go', 'Assessment period - discover your usage patterns', 0.00, 0.00, 0.00, '[
  "Pay $1 per question/request",
  "Optional $1 tip per interaction", 
  "Access to all personality types",
  "Basic relationship guidance",
  "First month assessment period"
]'::jsonb, true),

('Essential Concierge', 'Perfect for casual users seeking regular guidance', 29.00, 0.00, 29.00, '[
  "50 requests per month (~1.6 daily)",
  "Basic relationship coaching",
  "Profile optimization advice", 
  "Match conversation starters",
  "Emotional support & validation",
  "Dating anxiety management"
]'::jsonb, true),

('Premium Concierge', 'Ideal for active daters needing strategic support', 79.00, 0.00, 79.00, '[
  "150 requests per month (~5 daily)",
  "Advanced dating strategy planning",
  "Conflict resolution coaching",
  "Date planning assistance",
  "Priority response times (under 2 minutes)",
  "Pre-date confidence building",
  "Post-date analysis & next steps"
]'::jsonb, true),

('Elite Concierge', 'Complete relationship counseling & life coaching', 149.00, 0.00, 149.00, '[
  "Unlimited requests",
  "24/7 availability", 
  "Personal relationship counseling",
  "Crisis intervention support",
  "Custom date experiences planning",
  "Weekly relationship health check-ins",
  "Family dynamics advice",
  "Career impact on dating guidance"
]'::jsonb, true),

('Platinum Concierge', 'Ultimate life & relationship transformation', 299.00, 0.00, 299.00, '[
  "Everything in Elite +",
  "Video/voice consultation requests",
  "Real-time date coaching (text during dates)",
  "Professional matchmaker insights", 
  "Family/friends relationship advice",
  "Life coaching beyond dating",
  "Financial planning for relationships",
  "Long-term life partnership strategy",
  "Therapy-level emotional support"
]'::jsonb, true);

-- Update concierge request charges table to handle usage tracking
ALTER TABLE concierge_request_charges 
ADD COLUMN IF NOT EXISTS subscription_tier text DEFAULT 'pay_as_you_go',
ADD COLUMN IF NOT EXISTS monthly_usage_count integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS usage_period_start date DEFAULT CURRENT_DATE;

-- Create monthly usage tracking function
CREATE OR REPLACE FUNCTION track_concierge_usage(
  target_user_id uuid,
  tier_name text,
  request_cost numeric DEFAULT 1.00
) RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  usage_limits jsonb := '{
    "pay_as_you_go": -1,
    "Essential Concierge": 50,
    "Premium Concierge": 150, 
    "Elite Concierge": -1,
    "Platinum Concierge": -1
  }'::jsonb;
  current_usage integer;
  usage_limit integer;
BEGIN
  -- Get usage limit for tier (-1 means unlimited)
  usage_limit := (usage_limits->tier_name)::integer;
  
  -- If unlimited tier, allow request
  IF usage_limit = -1 THEN
    INSERT INTO concierge_request_charges (
      user_id, personality_id, request_type, charge_amount, 
      subscription_tier, payment_status
    ) VALUES (
      target_user_id, 
      (SELECT id FROM concierge_personalities LIMIT 1),
      'monthly_tier_request',
      request_cost,
      tier_name,
      'completed'
    );
    RETURN true;
  END IF;
  
  -- Check current month usage
  SELECT COUNT(*) INTO current_usage
  FROM concierge_request_charges
  WHERE user_id = target_user_id 
    AND subscription_tier = tier_name
    AND DATE_TRUNC('month', charged_at) = DATE_TRUNC('month', CURRENT_DATE);
  
  -- Check if under limit
  IF current_usage < usage_limit THEN
    INSERT INTO concierge_request_charges (
      user_id, personality_id, request_type, charge_amount,
      subscription_tier, payment_status
    ) VALUES (
      target_user_id,
      (SELECT id FROM concierge_personalities LIMIT 1), 
      'monthly_tier_request',
      request_cost,
      tier_name,
      'completed'
    );
    RETURN true;
  END IF;
  
  RETURN false;
END;
$$;