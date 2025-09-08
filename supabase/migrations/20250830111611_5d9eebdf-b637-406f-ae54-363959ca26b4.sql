-- Update subscription plans to new $5.99 base model
UPDATE subscription_plans 
SET base_price = 5.99, 
    total_monthly_price = 5.99, 
    concierge_addon_price = 0.00,
    name = 'Base Subscription',
    description = 'Access to the life connections platform'
WHERE name = 'Base Subscription';

-- Create concierge personalities table
CREATE TABLE public.concierge_personalities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  personality_type TEXT NOT NULL,
  communication_style TEXT NOT NULL,
  traits JSONB NOT NULL DEFAULT '[]'::jsonb,
  avatar_emoji TEXT NOT NULL DEFAULT '💝',
  price NUMERIC NOT NULL DEFAULT 1.99,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.concierge_personalities ENABLE ROW LEVEL SECURITY;

-- Allow all authenticated users to view active personalities
CREATE POLICY "Authenticated users can view active personalities" 
ON public.concierge_personalities 
FOR SELECT 
USING (auth.role() = 'authenticated' AND is_active = true);

-- Create user concierge selections table
CREATE TABLE public.user_concierge_selections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  personality_id UUID NOT NULL REFERENCES public.concierge_personalities(id),
  is_active BOOLEAN NOT NULL DEFAULT true,
  selected_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  payment_reference TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, personality_id)
);

-- Enable RLS
ALTER TABLE public.user_concierge_selections ENABLE ROW LEVEL SECURITY;

-- Users can manage their own selections
CREATE POLICY "Users can manage their own concierge selections" 
ON public.user_concierge_selections 
FOR ALL 
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- Create concierge request charges table
CREATE TABLE public.concierge_request_charges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  personality_id UUID NOT NULL REFERENCES public.concierge_personalities(id),
  request_type TEXT NOT NULL,
  request_details JSONB NOT NULL DEFAULT '{}'::jsonb,
  charge_amount NUMERIC NOT NULL DEFAULT 1.00,
  charged_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  payment_status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.concierge_request_charges ENABLE ROW LEVEL SECURITY;

-- Users can view their own charges
CREATE POLICY "Users can view their own request charges" 
ON public.concierge_request_charges 
FOR SELECT 
USING (auth.uid() = user_id);

-- System can manage charges
CREATE POLICY "System can manage request charges" 
ON public.concierge_request_charges 
FOR ALL 
USING (true);

-- Insert the 12 concierge personalities
INSERT INTO public.concierge_personalities (name, description, personality_type, communication_style, traits, avatar_emoji) VALUES
('The Wingman', 'Direct, supportive with "bro" energy - your dating wingman who has your back', 'Classic', 'Direct and encouraging', '["supportive", "confident", "straightforward", "loyal"]', '🤝'),
('The Best Friend', 'Warm, encouraging, sisterly advice - like talking to your closest girlfriend', 'Classic', 'Warm and nurturing', '["caring", "empathetic", "encouraging", "understanding"]', '👯‍♀️'),
('The Matchmaker', 'Wise, intuitive, relationship-focused - knows what makes connections work', 'Classic', 'Wise and intuitive', '["insightful", "experienced", "strategic", "romantic"]', '💕'),
('The Sassy Queen', 'Bold, confident, tells it like it is - no filter, just truth', 'Sass & Attitude', 'Bold and confident', '["fierce", "honest", "confident", "empowering"]', '👑'),
('The Brutally Honest', 'No-nonsense, direct feedback, tough love when you need it most', 'Sass & Attitude', 'Direct and unfiltered', '["honest", "straightforward", "tough", "practical"]', '💪'),
('The Diva', 'Glamorous, dramatic, high-maintenance energy - fabulous and knows it', 'Sass & Attitude', 'Dramatic and glamorous', '["dramatic", "glamorous", "confident", "expressive"]', '✨'),
('The Comedy Relief', 'Witty, humorous, keeps things light - makes dating fun again', 'Fun & Playful', 'Humorous and lighthearted', '["funny", "witty", "entertaining", "positive"]', '😂'),
('The Hype Person', 'Energetic, enthusiastic, confidence-boosting - your personal cheerleader', 'Fun & Playful', 'Enthusiastic and energetic', '["energetic", "motivating", "positive", "supportive"]', '🎉'),
('The Romantic', 'Sweet, poetic, hopeless romantic vibes - believes in fairy tale love', 'Fun & Playful', 'Dreamy and romantic', '["romantic", "poetic", "optimistic", "tender"]', '🌹'),
('The LGBTQ+ Advocate', 'Understanding, inclusive, community-focused - gets your unique journey', 'Specialized', 'Inclusive and understanding', '["inclusive", "understanding", "supportive", "community-minded"]', '🏳️‍🌈'),
('The Zen Master', 'Calm, mindful, anxiety-reducing approach - brings peace to your dating life', 'Specialized', 'Calm and mindful', '["peaceful", "mindful", "calming", "wise"]', '🧘‍♀️'),
('The Strategist', 'Analytical, game-theory focused, tactical dating approach', 'Specialized', 'Analytical and strategic', '["strategic", "analytical", "logical", "tactical"]', '🎯');