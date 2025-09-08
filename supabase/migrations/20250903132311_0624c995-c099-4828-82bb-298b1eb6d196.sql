-- Create user_subscriptions table
CREATE TABLE public.user_subscriptions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  subscription_plan_id UUID NOT NULL REFERENCES public.subscription_plans(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled', 'expired', 'pending')),
  stripe_subscription_id TEXT,
  stripe_customer_id TEXT,
  current_period_start TIMESTAMP WITH TIME ZONE,
  current_period_end TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user_concierge_selections table
CREATE TABLE public.user_concierge_selections (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  personality_id UUID NOT NULL REFERENCES public.concierge_personalities(id) ON DELETE CASCADE,
  service_type TEXT NOT NULL CHECK (service_type IN ('concierge', 'personal_assistant', 'dating_coach')),
  custom_name TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  selected_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, personality_id, service_type)
);

-- Enable RLS on both tables
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_concierge_selections ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_subscriptions
CREATE POLICY "Users can view their own subscriptions"
ON public.user_subscriptions
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own subscriptions"
ON public.user_subscriptions
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own subscriptions"
ON public.user_subscriptions
FOR UPDATE
USING (auth.uid() = user_id);

-- RLS Policies for user_concierge_selections
CREATE POLICY "Users can view their own concierge selections"
ON public.user_concierge_selections
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own concierge selections"
ON public.user_concierge_selections
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own concierge selections"
ON public.user_concierge_selections
FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own concierge selections"
ON public.user_concierge_selections
FOR DELETE
USING (auth.uid() = user_id);

-- Create indexes for better performance
CREATE INDEX idx_user_subscriptions_user_id ON public.user_subscriptions(user_id);
CREATE INDEX idx_user_subscriptions_status ON public.user_subscriptions(status);
CREATE INDEX idx_user_concierge_selections_user_id ON public.user_concierge_selections(user_id);
CREATE INDEX idx_user_concierge_selections_active ON public.user_concierge_selections(is_active);

-- Add trigger for automatic timestamp updates
CREATE TRIGGER update_user_subscriptions_updated_at
BEFORE UPDATE ON public.user_subscriptions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_concierge_selections_updated_at
BEFORE UPDATE ON public.user_concierge_selections
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();