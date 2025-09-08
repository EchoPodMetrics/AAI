-- Create matches table for storing match results
CREATE TABLE public.matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  matched_user_id UUID NOT NULL,
  compatibility_score INTEGER NOT NULL DEFAULT 0,
  match_reasoning JSONB DEFAULT '{}',
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'liked', 'passed', 'mutual', 'blocked')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ DEFAULT (now() + INTERVAL '7 days'),
  interaction_data JSONB DEFAULT '{}',
  ai_insights JSONB DEFAULT '{}'
);

-- Create compatibility_factors table for detailed compatibility analysis
CREATE TABLE public.compatibility_factors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id UUID NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  factor_type TEXT NOT NULL,
  factor_name TEXT NOT NULL,
  score INTEGER NOT NULL DEFAULT 0,
  weight DECIMAL(3,2) DEFAULT 1.0,
  explanation TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create user_preferences table for advanced matching preferences
CREATE TABLE public.user_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  preference_type TEXT NOT NULL,
  preference_data JSONB NOT NULL DEFAULT '{}',
  priority_weight DECIMAL(3,2) DEFAULT 1.0,
  is_dealbreaker BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create match_interactions table for tracking user behavior
CREATE TABLE public.match_interactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  match_id UUID NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  interaction_type TEXT NOT NULL CHECK (interaction_type IN ('view', 'like', 'pass', 'super_like', 'message', 'report')),
  interaction_data JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.compatibility_factors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.match_interactions ENABLE ROW LEVEL SECURITY;

-- RLS Policies for matches
CREATE POLICY "Users can view their own matches" ON public.matches
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can update their own matches" ON public.matches
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Service role can manage all matches" ON public.matches
  FOR ALL USING (true);

-- RLS Policies for compatibility_factors  
CREATE POLICY "Users can view compatibility factors for their matches" ON public.compatibility_factors
  FOR SELECT USING (
    match_id IN (SELECT id FROM public.matches WHERE user_id = auth.uid())
  );

-- RLS Policies for user_preferences
CREATE POLICY "Users can manage their own preferences" ON public.user_preferences
  FOR ALL USING (user_id = auth.uid());

-- RLS Policies for match_interactions
CREATE POLICY "Users can view their own interactions" ON public.match_interactions
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can create their own interactions" ON public.match_interactions
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Service role can manage all interactions" ON public.match_interactions
  FOR ALL USING (true);

-- Create indexes for performance
CREATE INDEX idx_matches_user_id ON public.matches(user_id);
CREATE INDEX idx_matches_status ON public.matches(status);
CREATE INDEX idx_matches_compatibility_score ON public.matches(compatibility_score DESC);
CREATE INDEX idx_matches_expires_at ON public.matches(expires_at);
CREATE INDEX idx_compatibility_factors_match_id ON public.compatibility_factors(match_id);
CREATE INDEX idx_user_preferences_user_id ON public.user_preferences(user_id);
CREATE INDEX idx_match_interactions_user_id ON public.match_interactions(user_id);
CREATE INDEX idx_match_interactions_match_id ON public.match_interactions(match_id);

-- Create function to update match timestamps
CREATE OR REPLACE FUNCTION update_match_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers
CREATE TRIGGER update_matches_timestamp
  BEFORE UPDATE ON public.matches
  FOR EACH ROW EXECUTE FUNCTION update_match_timestamp();

CREATE TRIGGER update_user_preferences_timestamp
  BEFORE UPDATE ON public.user_preferences
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();