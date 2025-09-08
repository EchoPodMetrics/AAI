-- Enhanced user profiles for AI matching
-- Add comprehensive fields for personality, preferences, and lifestyle

-- Add new columns to existing profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS interests text[],
ADD COLUMN IF NOT EXISTS personality_traits jsonb DEFAULT '{}',
ADD COLUMN IF NOT EXISTS lifestyle_preferences jsonb DEFAULT '{}',
ADD COLUMN IF NOT EXISTS relationship_goals jsonb DEFAULT '{}',
ADD COLUMN IF NOT EXISTS communication_style jsonb DEFAULT '{}',
ADD COLUMN IF NOT EXISTS deal_breakers text[],
ADD COLUMN IF NOT EXISTS values jsonb DEFAULT '{}',
ADD COLUMN IF NOT EXISTS photos text[],
ADD COLUMN IF NOT EXISTS is_verified boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS verification_level text DEFAULT 'basic',
ADD COLUMN IF NOT EXISTS last_active timestamp with time zone DEFAULT now(),
ADD COLUMN IF NOT EXISTS profile_completion_score integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS matching_preferences jsonb DEFAULT '{}',
ADD COLUMN IF NOT EXISTS education_level text,
ADD COLUMN IF NOT EXISTS profession text,
ADD COLUMN IF NOT EXISTS height integer, -- in cm
ADD COLUMN IF NOT EXISTS body_type text,
ADD COLUMN IF NOT EXISTS smoking_preference text,
ADD COLUMN IF NOT EXISTS drinking_preference text,
ADD COLUMN IF NOT EXISTS exercise_frequency text,
ADD COLUMN IF NOT EXISTS religion text,
ADD COLUMN IF NOT EXISTS political_views text,
ADD COLUMN IF NOT EXISTS children_status text,
ADD COLUMN IF NOT EXISTS children_preference text,
ADD COLUMN IF NOT EXISTS pet_preference text,
ADD COLUMN IF NOT EXISTS languages_spoken text[],
ADD COLUMN IF NOT EXISTS travel_frequency text,
ADD COLUMN IF NOT EXISTS social_media_activity text,
ADD COLUMN IF NOT EXISTS introversion_score integer, -- 1-10 scale
ADD COLUMN IF NOT EXISTS emotional_intelligence_score integer, -- 1-10 scale
ADD COLUMN IF NOT EXISTS humor_style text,
ADD COLUMN IF NOT EXISTS conflict_resolution_style text,
ADD COLUMN IF NOT EXISTS love_language text,
ADD COLUMN IF NOT EXISTS attachment_style text,
ADD COLUMN IF NOT EXISTS mbti_type text,
ADD COLUMN IF NOT EXISTS enneagram_type text,
ADD COLUMN IF NOT EXISTS big_five_scores jsonb DEFAULT '{}'; -- openness, conscientiousness, extraversion, agreeableness, neuroticism

-- Create personality assessment responses table
CREATE TABLE IF NOT EXISTS public.personality_assessments (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  assessment_type text NOT NULL, -- 'big_five', 'mbti', 'enneagram', 'attachment', 'love_language'
  questions_answered jsonb NOT NULL DEFAULT '[]',
  raw_scores jsonb NOT NULL DEFAULT '{}',
  final_results jsonb NOT NULL DEFAULT '{}',
  completed_at timestamp with time zone DEFAULT now(),
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on personality assessments
ALTER TABLE public.personality_assessments ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for personality assessments
CREATE POLICY "Users can view their own assessments" 
ON public.personality_assessments 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own assessments" 
ON public.personality_assessments 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own assessments" 
ON public.personality_assessments 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create user preferences table for detailed matching criteria
CREATE TABLE IF NOT EXISTS public.user_matching_preferences (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  age_range_min integer DEFAULT 18,
  age_range_max integer DEFAULT 99,
  distance_range integer DEFAULT 50, -- in km
  preferred_locations text[],
  education_preference text[],
  profession_preferences text[],
  height_preference_min integer, -- in cm
  height_preference_max integer, -- in cm
  body_type_preferences text[],
  lifestyle_compatibility_weights jsonb DEFAULT '{}', -- weights for different lifestyle factors
  personality_compatibility_weights jsonb DEFAULT '{}', -- weights for personality matching
  deal_breaker_preferences text[],
  must_have_traits text[],
  nice_to_have_traits text[],
  communication_frequency_preference text,
  date_style_preferences text[],
  relationship_timeline_preference text,
  exclusivity_preference text,
  family_plan_compatibility boolean DEFAULT true,
  religious_compatibility_importance integer DEFAULT 5, -- 1-10 scale
  political_compatibility_importance integer DEFAULT 5, -- 1-10 scale
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now()
);

-- Enable RLS on matching preferences
ALTER TABLE public.user_matching_preferences ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for matching preferences
CREATE POLICY "Users can view their own matching preferences" 
ON public.user_matching_preferences 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own matching preferences" 
ON public.user_matching_preferences 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own matching preferences" 
ON public.user_matching_preferences 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create user interactions table to track matching behavior
CREATE TABLE IF NOT EXISTS public.user_interactions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  target_user_id uuid NOT NULL REFERENCES public.profiles(user_id) ON DELETE CASCADE,
  interaction_type text NOT NULL, -- 'view', 'like', 'super_like', 'pass', 'match', 'message', 'block', 'report'
  interaction_data jsonb DEFAULT '{}', -- additional context data
  created_at timestamp with time zone DEFAULT now(),
  
  -- Prevent duplicate interactions of same type between same users on same day
  UNIQUE(user_id, target_user_id, interaction_type, DATE(created_at))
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
  IF profile_record.lifestyle_preferences IS NOT NULL AND jsonb_array_length(profile_record.lifestyle_preferences) > 0 THEN score := score + 5; END IF;
  IF profile_record.relationship_goals IS NOT NULL AND jsonb_array_length(profile_record.relationship_goals) > 0 THEN score := score + 5; END IF;
  IF profile_record.values IS NOT NULL AND jsonb_array_length(profile_record.values) > 0 THEN score := score + 5; END IF;
  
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

-- Enable the pg_trgm extension for text similarity matching
CREATE EXTENSION IF NOT EXISTS pg_trgm;