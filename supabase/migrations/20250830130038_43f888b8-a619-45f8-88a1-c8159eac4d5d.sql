-- Create social media connections table
CREATE TABLE public.user_social_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  platform TEXT NOT NULL, -- 'instagram', 'linkedin', 'twitter', 'facebook', 'tiktok', 'spotify'
  platform_user_id TEXT,
  platform_username TEXT,
  access_token TEXT, -- encrypted
  refresh_token TEXT, -- encrypted
  profile_data JSONB DEFAULT '{}',
  last_synced_at TIMESTAMPTZ,
  is_active BOOLEAN DEFAULT true,
  permissions_granted JSONB DEFAULT '[]', -- what data user allowed us to access
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, platform)
);

-- Create profile assistance sessions table
CREATE TABLE public.profile_assistance_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  session_type TEXT NOT NULL, -- 'free_manual', 'ai_assisted', 'concierge_guided'
  personality_id UUID REFERENCES concierge_personalities(id),
  price_paid NUMERIC DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'active', -- 'active', 'completed', 'abandoned'
  completion_percentage INTEGER DEFAULT 0,
  session_data JSONB DEFAULT '{}', -- stores AI responses, user choices, etc
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  last_activity_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create profile insights table (AI-generated insights from social media)
CREATE TABLE public.profile_insights (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  insight_type TEXT NOT NULL, -- 'personality_traits', 'interests', 'lifestyle', 'values', 'visual_preferences'
  source_platform TEXT, -- which social media platform this came from
  confidence_score NUMERIC CHECK (confidence_score >= 0 AND confidence_score <= 1),
  insight_data JSONB NOT NULL,
  is_user_confirmed BOOLEAN DEFAULT NULL, -- null = not reviewed, true = confirmed, false = rejected
  generated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.user_social_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_assistance_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_insights ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_social_connections
CREATE POLICY "Users can manage their own social connections" 
ON public.user_social_connections 
FOR ALL 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- RLS Policies for profile_assistance_sessions
CREATE POLICY "Users can manage their own assistance sessions" 
ON public.profile_assistance_sessions 
FOR ALL 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- RLS Policies for profile_insights
CREATE POLICY "Users can manage their own profile insights" 
ON public.profile_insights 
FOR ALL 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX idx_user_social_connections_user_id ON public.user_social_connections(user_id);
CREATE INDEX idx_user_social_connections_platform ON public.user_social_connections(platform);
CREATE INDEX idx_profile_assistance_sessions_user_id ON public.profile_assistance_sessions(user_id);
CREATE INDEX idx_profile_assistance_sessions_status ON public.profile_assistance_sessions(status);
CREATE INDEX idx_profile_insights_user_id ON public.profile_insights(user_id);
CREATE INDEX idx_profile_insights_type ON public.profile_insights(insight_type);

-- Create triggers for updated_at
CREATE TRIGGER update_user_social_connections_updated_at
  BEFORE UPDATE ON public.user_social_connections
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_profile_assistance_sessions_updated_at
  BEFORE UPDATE ON public.profile_assistance_sessions
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_profile_insights_updated_at
  BEFORE UPDATE ON public.profile_insights
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();