-- Enhanced user profiles for AI matching - Part 1: Profiles table enhancement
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

-- Enable the pg_trgm extension for text similarity matching
CREATE EXTENSION IF NOT EXISTS pg_trgm;