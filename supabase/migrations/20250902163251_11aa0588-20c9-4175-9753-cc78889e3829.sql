-- Create subscription_plans table
CREATE TABLE public.subscription_plans (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  total_monthly_price INTEGER NOT NULL, -- Price in cents
  currency TEXT NOT NULL DEFAULT 'USD',
  features JSONB DEFAULT '[]',
  is_active BOOLEAN NOT NULL DEFAULT true,
  stripe_price_id TEXT,
  billing_interval TEXT DEFAULT 'month',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;

-- Create policy for public read access to active plans
CREATE POLICY "Anyone can view active subscription plans" 
ON public.subscription_plans 
FOR SELECT 
USING (is_active = true);

-- Insert some default subscription plans
INSERT INTO public.subscription_plans (name, description, total_monthly_price, features, is_active) VALUES
('Free', 'Basic features to get started', 0, '["Basic matching", "Up to 5 matches per day", "Basic messaging"]', true),
('Premium', 'Enhanced features for serious daters', 1999, '["Advanced matching", "Unlimited matches", "Priority support", "Read receipts", "Advanced filters"]', true),
('Elite', 'Premium features plus personal concierge', 4999, '["All Premium features", "Personal dating concierge", "Profile optimization", "Date planning assistance", "24/7 priority support"]', true);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_subscription_plans_updated_at
  BEFORE UPDATE ON public.subscription_plans
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();