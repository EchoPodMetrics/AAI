-- Create compatibility scores table for AI matching
CREATE TABLE public.compatibility_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_1_id UUID NOT NULL,
  user_2_id UUID NOT NULL,
  overall_compatibility_percentage INTEGER NOT NULL DEFAULT 0,
  compatibility_breakdown JSONB NOT NULL DEFAULT '{}',
  ai_analysis_report JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_1_id, user_2_id)
);

-- Enable RLS
ALTER TABLE public.compatibility_scores ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view compatibility scores for themselves"
ON public.compatibility_scores
FOR SELECT
USING (user_1_id = auth.uid() OR user_2_id = auth.uid());

CREATE POLICY "Service role can manage compatibility scores"
ON public.compatibility_scores
FOR ALL
USING (true);

-- Create cloaked matches table for anonymous interactions
CREATE TABLE public.cloaked_matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_1_id UUID NOT NULL,
  user_2_id UUID NOT NULL,
  compatibility_score_id UUID REFERENCES public.compatibility_scores(id),
  user_1_cloaked_name TEXT,
  user_2_cloaked_name TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  interaction_level TEXT NOT NULL DEFAULT 'anonymous',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  revealed_at TIMESTAMP WITH TIME ZONE,
  UNIQUE(user_1_id, user_2_id)
);

-- Enable RLS
ALTER TABLE public.cloaked_matches ENABLE ROW LEVEL SECURITY;

-- Create policies for cloaked matches
CREATE POLICY "Users can view their cloaked matches"
ON public.cloaked_matches
FOR SELECT
USING (user_1_id = auth.uid() OR user_2_id = auth.uid());

CREATE POLICY "Users can update their cloaked matches"
ON public.cloaked_matches
FOR UPDATE
USING (user_1_id = auth.uid() OR user_2_id = auth.uid());

CREATE POLICY "Service role can manage cloaked matches"
ON public.cloaked_matches
FOR ALL
USING (true);

-- Create AI concierge communications table
CREATE TABLE public.ai_concierge_communications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  from_user_id UUID NOT NULL,
  to_user_id UUID NOT NULL,
  communication_type TEXT NOT NULL DEFAULT 'compatibility_analysis',
  shared_data JSONB NOT NULL DEFAULT '{}',
  analysis_results JSONB NOT NULL DEFAULT '{}',
  processed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.ai_concierge_communications ENABLE ROW LEVEL SECURITY;

-- Create policies for AI communications
CREATE POLICY "Service role can manage AI communications"
ON public.ai_concierge_communications
FOR ALL
USING (true);

-- Create triggers for updated_at
CREATE TRIGGER update_compatibility_scores_updated_at
BEFORE UPDATE ON public.compatibility_scores
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_cloaked_matches_updated_at
BEFORE UPDATE ON public.cloaked_matches
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();