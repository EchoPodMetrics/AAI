-- Enhanced user profiles for AI matching - Part 2: Interactions and matches (fixed)
-- Create user interactions and matches tables with functions

-- Create user interactions table to track matching behavior
CREATE TABLE IF NOT EXISTS public.user_interactions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  target_user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  interaction_type text NOT NULL, -- 'view', 'like', 'super_like', 'pass', 'match', 'message', 'block', 'report'
  interaction_data jsonb DEFAULT '{}', -- additional context data
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on user interactions
ALTER TABLE public.user_interactions ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for user interactions
CREATE POLICY "Users can view interactions involving them" 
ON public.user_interactions 
FOR SELECT 
USING (auth.uid() = user_id OR auth.uid() = target_user_id);

CREATE POLICY "Users can insert their own interactions" 
ON public.user_interactions 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Create matches table for confirmed mutual matches
CREATE TABLE IF NOT EXISTS public.matches (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user1_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  user2_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  matched_at timestamp with time zone DEFAULT now(),
  compatibility_score numeric(5,2), -- AI calculated compatibility score
  matching_factors jsonb DEFAULT '{}', -- what factors led to the match
  conversation_starter text, -- AI generated conversation starter
  match_quality text DEFAULT 'standard', -- 'premium', 'standard', 'wildcard'
  is_active boolean DEFAULT true,
  last_interaction timestamp with time zone,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  
  -- Ensure user1_id < user2_id to prevent duplicates
  CHECK (user1_id < user2_id),
  UNIQUE(user1_id, user2_id)
);

-- Enable RLS on matches
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for matches
CREATE POLICY "Users can view their own matches" 
ON public.matches 
FOR SELECT 
USING (auth.uid() = user1_id OR auth.uid() = user2_id);

CREATE POLICY "System can insert matches" 
ON public.matches 
FOR INSERT 
WITH CHECK (true); -- Matches are created by the system, not directly by users

CREATE POLICY "Users can update their matches" 
ON public.matches 
FOR UPDATE 
USING (auth.uid() = user1_id OR auth.uid() = user2_id);

-- Create function to calculate profile completion score
CREATE OR REPLACE FUNCTION public.calculate_profile_completion_score(profile_user_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  score integer := 0;
  profile_record RECORD;
BEGIN
  SELECT * INTO profile_record FROM public.profiles WHERE user_id = profile_user_id;
  
  IF profile_record IS NULL THEN
    RETURN 0;
  END IF;
  
  -- Basic info (30 points)
  IF profile_record.display_name IS NOT NULL AND length(profile_record.display_name) > 0 THEN score := score + 5; END IF;
  IF profile_record.age IS NOT NULL THEN score := score + 5; END IF;
  IF profile_record.location IS NOT NULL AND length(profile_record.location) > 0 THEN score := score + 5; END IF;
  IF profile_record.bio IS NOT NULL AND length(profile_record.bio) > 50 THEN score := score + 10; END IF;
  IF profile_record.profession IS NOT NULL AND length(profile_record.profession) > 0 THEN score := score + 5; END IF;
  
  -- Photos (20 points)
  IF profile_record.photos IS NOT NULL AND array_length(profile_record.photos, 1) >= 1 THEN score := score + 5; END IF;
  IF profile_record.photos IS NOT NULL AND array_length(profile_record.photos, 1) >= 3 THEN score := score + 10; END IF;
  IF profile_record.photos IS NOT NULL AND array_length(profile_record.photos, 1) >= 5 THEN score := score + 5; END IF;
  
  -- Interests and preferences (25 points)
  IF profile_record.interests IS NOT NULL AND array_length(profile_record.interests, 1) >= 3 THEN score := score + 10; END IF;
  IF profile_record.lifestyle_preferences IS NOT NULL AND jsonb_typeof(profile_record.lifestyle_preferences) = 'object' THEN score := score + 5; END IF;
  IF profile_record.relationship_goals IS NOT NULL AND jsonb_typeof(profile_record.relationship_goals) = 'object' THEN score := score + 5; END IF;
  IF profile_record.values IS NOT NULL AND jsonb_typeof(profile_record.values) = 'object' THEN score := score + 5; END IF;
  
  -- Personality and lifestyle details (25 points)
  IF profile_record.mbti_type IS NOT NULL THEN score := score + 5; END IF;
  IF profile_record.love_language IS NOT NULL THEN score := score + 5; END IF;
  IF profile_record.education_level IS NOT NULL THEN score := score + 3; END IF;
  IF profile_record.exercise_frequency IS NOT NULL THEN score := score + 3; END IF;
  IF profile_record.travel_frequency IS NOT NULL THEN score := score + 3; END IF;
  IF profile_record.languages_spoken IS NOT NULL AND array_length(profile_record.languages_spoken, 1) >= 1 THEN score := score + 3; END IF;
  IF profile_record.humor_style IS NOT NULL THEN score := score + 3; END IF;
  
  RETURN score;
END;
$$;

-- Create trigger to automatically update profile completion score
CREATE OR REPLACE FUNCTION public.update_profile_completion_score()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.profile_completion_score := public.calculate_profile_completion_score(NEW.user_id);
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

-- Add trigger to profiles table
DROP TRIGGER IF EXISTS update_profile_completion_trigger ON public.profiles;
CREATE TRIGGER update_profile_completion_trigger
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_profile_completion_score();

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_profiles_location ON public.profiles USING gin(location gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_profiles_interests ON public.profiles USING gin(interests);
CREATE INDEX IF NOT EXISTS idx_profiles_age ON public.profiles(age);
CREATE INDEX IF NOT EXISTS idx_profiles_verification ON public.profiles(is_verified, verification_level);
CREATE INDEX IF NOT EXISTS idx_profiles_last_active ON public.profiles(last_active);
CREATE INDEX IF NOT EXISTS idx_profiles_completion_score ON public.profiles(profile_completion_score);

CREATE INDEX IF NOT EXISTS idx_user_interactions_user_target ON public.user_interactions(user_id, target_user_id);
CREATE INDEX IF NOT EXISTS idx_user_interactions_type ON public.user_interactions(interaction_type);
CREATE INDEX IF NOT EXISTS idx_user_interactions_created ON public.user_interactions(created_at);

CREATE INDEX IF NOT EXISTS idx_matches_users ON public.matches(user1_id, user2_id);
CREATE INDEX IF NOT EXISTS idx_matches_compatibility ON public.matches(compatibility_score);
CREATE INDEX IF NOT EXISTS idx_matches_active ON public.matches(is_active);
CREATE INDEX IF NOT EXISTS idx_matches_created ON public.matches(created_at);