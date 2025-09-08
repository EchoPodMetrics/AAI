-- Create missing database functions and tables for the complete platform

-- Create concierge_conversations table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.concierge_conversations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  conversation_data JSONB NOT NULL DEFAULT '{}',
  last_message_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on concierge_conversations
ALTER TABLE public.concierge_conversations ENABLE ROW LEVEL SECURITY;

-- Create policies for concierge_conversations (drop first if exists)
DROP POLICY IF EXISTS "Users can manage their own conversations" ON public.concierge_conversations;
CREATE POLICY "Users can manage their own conversations" ON public.concierge_conversations
FOR ALL USING (auth.uid() = user_id);

-- Create concierge_request_charges table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.concierge_request_charges (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  personality_id UUID REFERENCES public.concierge_personalities(id),
  request_type TEXT NOT NULL,
  request_details JSONB NOT NULL DEFAULT '{}',
  amount DECIMAL(10,2) NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'pending',
  charged_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on concierge_request_charges
ALTER TABLE public.concierge_request_charges ENABLE ROW LEVEL SECURITY;

-- Create policies for concierge_request_charges (drop first if exists)
DROP POLICY IF EXISTS "Users can view their own charges" ON public.concierge_request_charges;
CREATE POLICY "Users can view their own charges" ON public.concierge_request_charges
FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Service role can manage charges" ON public.concierge_request_charges;
CREATE POLICY "Service role can manage charges" ON public.concierge_request_charges
FOR ALL USING (true);

-- Create user_subscriptions table if it doesn't exist
CREATE TABLE IF NOT EXISTS public.user_subscriptions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  subscription_plan_id UUID REFERENCES public.subscription_plans(id),
  status TEXT NOT NULL DEFAULT 'active',
  current_period_end TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on user_subscriptions
ALTER TABLE public.user_subscriptions ENABLE ROW LEVEL SECURITY;

-- Create policies for user_subscriptions (drop first if exists)
DROP POLICY IF EXISTS "Users can view their own subscriptions" ON public.user_subscriptions;
CREATE POLICY "Users can view their own subscriptions" ON public.user_subscriptions
FOR SELECT USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Service role can manage subscriptions" ON public.user_subscriptions;
CREATE POLICY "Service role can manage subscriptions" ON public.user_subscriptions
FOR ALL USING (true);