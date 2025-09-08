-- Create swipe preferences table to store user swipe data
CREATE TABLE public.swipe_preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  category TEXT NOT NULL, -- 'food', 'lifestyle', 'substances', etc.
  item_name TEXT NOT NULL, -- 'steak', 'smoking', 'wine', etc.
  preference_type TEXT NOT NULL CHECK (preference_type IN ('love', 'hate', 'indifferent', 'not_for_me_but_okay')),
  image_url TEXT,
  confidence_score DECIMAL DEFAULT 1.0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, category, item_name)
);

-- Create swipe sessions table to track usage for billing
CREATE TABLE public.swipe_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  swipes_used INTEGER NOT NULL DEFAULT 0,
  swipes_purchased INTEGER NOT NULL DEFAULT 0,
  session_cost_cents INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (now() + interval '24 hours')
);

-- Create preference categories table for AI to reference
CREATE TABLE public.preference_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category_name TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  description TEXT,
  priority_weight INTEGER DEFAULT 1,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Insert default categories
INSERT INTO public.preference_categories (category_name, display_name, description, priority_weight) VALUES
('food', 'Food & Dining', 'Food preferences and dietary habits', 8),
('substances', 'Lifestyle Choices', 'Smoking, drinking, and substance preferences', 10),
('activities', 'Activities & Hobbies', 'Recreational activities and interests', 6),
('lifestyle', 'Lifestyle Preferences', 'General lifestyle and values', 7),
('entertainment', 'Entertainment', 'Movies, music, and entertainment preferences', 5),
('travel', 'Travel & Adventure', 'Travel style and adventure preferences', 4),
('pets', 'Pets & Animals', 'Animal and pet preferences', 6),
('fitness', 'Health & Fitness', 'Exercise and health preferences', 5);

-- Enable RLS on all tables
ALTER TABLE public.swipe_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.swipe_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.preference_categories ENABLE ROW LEVEL SECURITY;

-- RLS Policies for swipe_preferences
CREATE POLICY "Users can manage their own swipe preferences"
ON public.swipe_preferences
FOR ALL
USING (auth.uid() = user_id);

-- RLS Policies for swipe_sessions
CREATE POLICY "Users can view their own swipe sessions"
ON public.swipe_sessions
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own swipe sessions"
ON public.swipe_sessions
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own swipe sessions"
ON public.swipe_sessions
FOR UPDATE
USING (auth.uid() = user_id);

-- RLS Policies for preference_categories
CREATE POLICY "Anyone can view active preference categories"
ON public.preference_categories
FOR SELECT
USING (is_active = true);

-- Add trigger for updated_at
CREATE TRIGGER update_swipe_preferences_updated_at
  BEFORE UPDATE ON public.swipe_preferences
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();