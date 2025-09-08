-- Create subscription plans table
CREATE TABLE public.subscription_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  base_price DECIMAL(10,2) NOT NULL DEFAULT 5.00,
  concierge_addon_price DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  total_monthly_price DECIMAL(10,2) NOT NULL,
  features JSONB DEFAULT '[]'::jsonb,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create user subscriptions table
CREATE TABLE public.user_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  subscription_plan_id UUID NOT NULL REFERENCES public.subscription_plans(id),
  paypal_subscription_id TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'cancelled', 'expired', 'suspended')),
  current_period_start TIMESTAMP WITH TIME ZONE,
  current_period_end TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  cancelled_at TIMESTAMP WITH TIME ZONE,
  trial_ends_at TIMESTAMP WITH TIME ZONE
);

-- Create concierge service levels table
CREATE TABLE public.concierge_tiers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  monthly_price DECIMAL(10,2) NOT NULL,
  features JSONB DEFAULT '[]'::jsonb,
  max_matches_per_month INTEGER,
  ai_involvement_level TEXT CHECK (ai_involvement_level IN ('basic', 'managed', 'wildcard', 'elite', 'platinum')),
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Insert default subscription plans
INSERT INTO public.subscription_plans (name, description, base_price, concierge_addon_price, total_monthly_price, features) VALUES
('Base Subscription', 'Basic dating platform access', 5.00, 0.00, 5.00, '["Basic matching", "Profile creation", "Chat functionality"]'::jsonb),
('Basic Concierge', 'AI-assisted matching with basic concierge support', 5.00, 5.00, 10.00, '["Basic matching", "Profile creation", "Chat functionality", "Basic concierge assistance"]'::jsonb),
('Wild Card Concierge', 'Random selection based on preferences', 5.00, 10.00, 15.00, '["Basic matching", "Profile creation", "Chat functionality", "Wild card matching algorithm", "Trait-based filtering"]'::jsonb),
('Elite Concierge', 'Advanced AI matching with personalized service', 5.00, 15.00, 20.00, '["Basic matching", "Profile creation", "Chat functionality", "Advanced AI matching", "Personal concierge support", "Priority matches"]'::jsonb),
('Platinum Concierge', 'Full AI hands-off experience with global search', 5.00, 49.99, 54.99, '["Basic matching", "Profile creation", "Chat functionality", "Full AI management", "Global partner search", "Social media integration", "Complete hands-off experience", "Priority support"]'::jsonb);

-- Insert concierge tiers
INSERT INTO public.concierge_tiers (name, description, monthly_price, features, max_matches_per_month, ai_involvement_level) VALUES
('No Concierge', 'Standard platform features only', 0.00, '["Self-managed matching", "Basic profile tools"]'::jsonb, NULL, 'basic'),
('Basic Concierge', 'AI-assisted matching with basic support', 5.00, '["AI-assisted matching", "Basic personality analysis", "Match recommendations"]'::jsonb, 20, 'basic'),
('Wild Card Concierge', 'Random trait-based matching system', 10.00, '["Wild card algorithm", "Trait-based exclusions", "Surprise matches"]'::jsonb, 30, 'wildcard'),
('Elite Concierge', 'Advanced AI with personalized service', 15.00, '["Advanced AI matching", "Personality deep-dive", "Personalized outreach", "Match quality optimization"]'::jsonb, 50, 'elite'),
('Platinum Concierge', 'Complete AI hands-off global experience', 49.99, '["Full AI management", "Global partner search", "Social media persona analysis", "Complete automation", "White-glove service"]'::jsonb, 100, 'platinum');

-- Enable RLS
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.concierge_tiers ENABLE ROW LEVEL SECURITY;

-- RLS Policies for subscription_plans (readable by all authenticated users)
CREATE POLICY "Subscription plans are viewable by authenticated users"
ON public.subscription_plans
FOR SELECT
TO authenticated
USING (is_active = true);

-- RLS Policies for user_subscriptions
CREATE POLICY "Users can view their own subscriptions"
ON public.user_subscriptions
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own subscriptions"
ON public.user_subscriptions
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own subscriptions"
ON public.user_subscriptions
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

-- RLS Policies for concierge_tiers (readable by all authenticated users)
CREATE POLICY "Concierge tiers are viewable by authenticated users"
ON public.concierge_tiers
FOR SELECT
TO authenticated
USING (is_active = true);

-- Add triggers for updated_at
CREATE TRIGGER update_subscription_plans_updated_at
  BEFORE UPDATE ON public.subscription_plans
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_subscriptions_updated_at
  BEFORE UPDATE ON public.user_subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Add indexes for performance
CREATE INDEX idx_user_subscriptions_user_id ON public.user_subscriptions(user_id);
CREATE INDEX idx_user_subscriptions_status ON public.user_subscriptions(status);
CREATE INDEX idx_user_subscriptions_paypal_id ON public.user_subscriptions(paypal_subscription_id);