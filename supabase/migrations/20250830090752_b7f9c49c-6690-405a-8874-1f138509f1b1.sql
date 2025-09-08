-- Component #3: Candidate Database Structure & Real User Pool Management

-- Create candidate pool management table
CREATE TABLE IF NOT EXISTS public.candidate_pools (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  pool_type text NOT NULL, -- 'daily', 'premium', 'wildcard', 'curated'
  candidates jsonb NOT NULL DEFAULT '[]', -- Array of candidate user IDs with metadata
  generated_at timestamp with time zone DEFAULT now(),
  expires_at timestamp with time zone,
  pool_size integer DEFAULT 0,
  viewed_candidates text[] DEFAULT '{}',
  liked_candidates text[] DEFAULT '{}',
  passed_candidates text[] DEFAULT '{}',
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on candidate pools
ALTER TABLE public.candidate_pools ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for candidate pools
CREATE POLICY "Users can view their own candidate pools" 
ON public.candidate_pools 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own candidate pools" 
ON public.candidate_pools 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own candidate pools" 
ON public.candidate_pools 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create matching queue for background processing
CREATE TABLE IF NOT EXISTS public.matching_queue (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  priority integer DEFAULT 5, -- 1 (highest) to 10 (lowest)
  status text DEFAULT 'pending', -- 'pending', 'processing', 'completed', 'failed'
  queue_type text NOT NULL, -- 'daily_refresh', 'premium_search', 'instant_match'
  parameters jsonb DEFAULT '{}',
  attempts integer DEFAULT 0,
  last_attempt timestamp with time zone,
  scheduled_for timestamp with time zone DEFAULT now(),
  completed_at timestamp with time zone,
  error_message text,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on matching queue
ALTER TABLE public.matching_queue ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for matching queue (system managed, users can view their own)
CREATE POLICY "Users can view their own matching queue items" 
ON public.matching_queue 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "System can manage matching queue" 
ON public.matching_queue 
FOR ALL 
USING (true);

-- Create daily match allocation table
CREATE TABLE IF NOT EXISTS public.daily_match_allocations (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  allocation_date date DEFAULT CURRENT_DATE,
  subscription_tier text NOT NULL,
  total_allocated integer DEFAULT 0,
  used_allocations integer DEFAULT 0,
  bonus_allocations integer DEFAULT 0, -- From special events, referrals, etc.
  premium_allocations integer DEFAULT 0, -- High-quality matches
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  
  UNIQUE(user_id, allocation_date)
);

-- Enable RLS on daily match allocations
ALTER TABLE public.daily_match_allocations ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for daily match allocations
CREATE POLICY "Users can view their own match allocations" 
ON public.daily_match_allocations 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "System can manage match allocations" 
ON public.daily_match_allocations 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Users can update their own allocations" 
ON public.daily_match_allocations 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create function to get daily match allocation for user
CREATE OR REPLACE FUNCTION public.get_daily_match_allocation(target_user_id uuid)
RETURNS TABLE(
  total_allocated integer,
  used_allocations integer,
  remaining_allocations integer,
  premium_allocations integer,
  subscription_tier text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  allocation_record RECORD;
  user_subscription RECORD;
BEGIN
  -- Get user's subscription tier
  SELECT sp.name INTO user_subscription
  FROM user_subscriptions us
  JOIN subscription_plans sp ON us.subscription_plan_id = sp.id
  WHERE us.user_id = target_user_id AND us.status = 'active'
  ORDER BY us.created_at DESC
  LIMIT 1;
  
  -- Get or create today's allocation
  SELECT * INTO allocation_record
  FROM daily_match_allocations
  WHERE user_id = target_user_id AND allocation_date = CURRENT_DATE;
  
  -- If no allocation exists, create one based on subscription tier
  IF allocation_record IS NULL THEN
    INSERT INTO daily_match_allocations (
      user_id, 
      subscription_tier,
      total_allocated,
      premium_allocations
    ) VALUES (
      target_user_id,
      COALESCE(user_subscription.name, 'Basic Concierge'),
      CASE 
        WHEN user_subscription.name = 'Platinum Concierge' THEN 50
        WHEN user_subscription.name = 'Elite Concierge' THEN 25
        WHEN user_subscription.name = 'Wild Card Concierge' THEN 15
        ELSE 10
      END,
      CASE 
        WHEN user_subscription.name = 'Platinum Concierge' THEN 20
        WHEN user_subscription.name = 'Elite Concierge' THEN 10
        WHEN user_subscription.name = 'Wild Card Concierge' THEN 5
        ELSE 2
      END
    ) RETURNING * INTO allocation_record;
  END IF;
  
  -- Return allocation details
  RETURN QUERY SELECT 
    allocation_record.total_allocated,
    allocation_record.used_allocations,
    (allocation_record.total_allocated + allocation_record.bonus_allocations - allocation_record.used_allocations) as remaining,
    allocation_record.premium_allocations,
    allocation_record.subscription_tier;
END;
$$;

-- Create function to consume match allocation
CREATE OR REPLACE FUNCTION public.consume_match_allocation(
  target_user_id uuid,
  allocation_type text DEFAULT 'standard'
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  allocation_record RECORD;
  can_consume boolean := false;
BEGIN
  -- Get current allocation
  SELECT * INTO allocation_record
  FROM daily_match_allocations
  WHERE user_id = target_user_id AND allocation_date = CURRENT_DATE;
  
  IF allocation_record IS NULL THEN
    -- Create allocation first
    PERFORM public.get_daily_match_allocation(target_user_id);
    
    SELECT * INTO allocation_record
    FROM daily_match_allocations
    WHERE user_id = target_user_id AND allocation_date = CURRENT_DATE;
  END IF;
  
  -- Check if user has remaining allocations
  IF allocation_type = 'premium' THEN
    can_consume := allocation_record.premium_allocations > 0;
  ELSE
    can_consume := (allocation_record.total_allocated + allocation_record.bonus_allocations) > allocation_record.used_allocations;
  END IF;
  
  -- Consume allocation if available
  IF can_consume THEN
    IF allocation_type = 'premium' THEN
      UPDATE daily_match_allocations 
      SET premium_allocations = premium_allocations - 1,
          updated_at = now()
      WHERE user_id = target_user_id AND allocation_date = CURRENT_DATE;
    ELSE
      UPDATE daily_match_allocations 
      SET used_allocations = used_allocations + 1,
          updated_at = now()
      WHERE user_id = target_user_id AND allocation_date = CURRENT_DATE;
    END IF;
  END IF;
  
  RETURN can_consume;
END;
$$;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_candidate_pools_user_type ON public.candidate_pools(user_id, pool_type);
CREATE INDEX IF NOT EXISTS idx_candidate_pools_expires ON public.candidate_pools(expires_at);
CREATE INDEX IF NOT EXISTS idx_matching_queue_status_priority ON public.matching_queue(status, priority, scheduled_for);
CREATE INDEX IF NOT EXISTS idx_matching_queue_user_status ON public.matching_queue(user_id, status);
CREATE INDEX IF NOT EXISTS idx_daily_allocations_user_date ON public.daily_match_allocations(user_id, allocation_date);

-- Create triggers for updated_at columns
CREATE TRIGGER update_candidate_pools_updated_at
  BEFORE UPDATE ON public.candidate_pools
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_matching_queue_updated_at
  BEFORE UPDATE ON public.matching_queue
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_daily_allocations_updated_at
  BEFORE UPDATE ON public.daily_match_allocations
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();