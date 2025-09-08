-- Create storage buckets for profile photos
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'profile-photos',
  'profile-photos',
  true,
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
);

-- Create storage policies for profile photos
CREATE POLICY "Users can upload their own profile photos"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'profile-photos' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view their own profile photos"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'profile-photos' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can update their own profile photos"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'profile-photos' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their own profile photos"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'profile-photos' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Add missing columns to profiles table
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS interests JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS profession TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS education_level TEXT;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS height INTEGER;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS photos JSONB DEFAULT '[]'::jsonb;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS profile_completion_score INTEGER DEFAULT 0;

-- Create user_concierge_selections table
CREATE TABLE public.user_concierge_selections (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  personality_id UUID REFERENCES public.concierge_personalities(id) ON DELETE CASCADE,
  is_active BOOLEAN NOT NULL DEFAULT true,
  selected_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  price_paid INTEGER,
  payment_method TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on user_concierge_selections
ALTER TABLE public.user_concierge_selections ENABLE ROW LEVEL SECURITY;

-- Create policies for user_concierge_selections
CREATE POLICY "Users can view their own concierge selections"
ON public.user_concierge_selections
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own concierge selections"
ON public.user_concierge_selections
FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own concierge selections"
ON public.user_concierge_selections
FOR UPDATE
USING (auth.uid() = user_id);

-- Create policy for service role to manage selections
CREATE POLICY "Service role can manage concierge selections"
ON public.user_concierge_selections
FOR ALL
USING (true);

-- Add trigger for updated_at
CREATE TRIGGER update_user_concierge_selections_updated_at
BEFORE UPDATE ON public.user_concierge_selections
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add sample concierge personalities with proper pricing
INSERT INTO public.concierge_personalities (name, description, traits, avatar_url, service_type, voice_id) VALUES
('The Best Friend', 'Supportive, encouraging, and always there for you', '["Supportive", "Understanding", "Encouraging", "Loyal"]', '👫', 'dating_coach', null),
('The Strategist', 'Analytical and strategic approach to dating success', '["Strategic", "Analytical", "Goal-oriented", "Efficient"]', '🎯', 'dating_coach', null),
('The Romantic', 'Passionate about love and meaningful connections', '["Romantic", "Passionate", "Intuitive", "Empathetic"]', '💕', 'dating_coach', null),
('The Life Coach', 'Holistic approach to personal growth and relationships', '["Motivational", "Holistic", "Growth-focused", "Inspiring"]', '🌟', 'life_coach', null),
('The Wellness Guru', 'Focus on mental health and emotional wellbeing', '["Mindful", "Calming", "Health-focused", "Balanced"]', '🧘', 'wellness_coach', null);

-- Update concierge_personalities to add missing columns and set proper pricing
ALTER TABLE public.concierge_personalities ADD COLUMN IF NOT EXISTS personality_type TEXT DEFAULT 'Dating Coach';
ALTER TABLE public.concierge_personalities ADD COLUMN IF NOT EXISTS communication_style TEXT DEFAULT 'Friendly and supportive';
ALTER TABLE public.concierge_personalities ADD COLUMN IF NOT EXISTS avatar_emoji TEXT DEFAULT '🤖';
ALTER TABLE public.concierge_personalities ADD COLUMN IF NOT EXISTS price INTEGER DEFAULT 199; -- $1.99 in cents

-- Update existing personalities with proper data
UPDATE public.concierge_personalities SET
  personality_type = 'Dating Coach',
  communication_style = 'Friendly and supportive',
  avatar_emoji = CASE 
    WHEN name = 'The Best Friend' THEN '👫'
    WHEN name = 'The Strategist' THEN '🎯'
    WHEN name = 'The Romantic' THEN '💕'
    WHEN name = 'The Life Coach' THEN '🌟'
    WHEN name = 'The Wellness Guru' THEN '🧘'
    ELSE '🤖'
  END,
  price = 199,
  communication_style = CASE
    WHEN name = 'The Best Friend' THEN 'Warm and encouraging'
    WHEN name = 'The Strategist' THEN 'Direct and analytical'
    WHEN name = 'The Romantic' THEN 'Passionate and intuitive'
    WHEN name = 'The Life Coach' THEN 'Motivational and inspiring'
    WHEN name = 'The Wellness Guru' THEN 'Calm and mindful'
    ELSE 'Friendly and supportive'
  END;

-- Create onboarding_progress table to track user journey
CREATE TABLE public.onboarding_progress (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  current_step TEXT NOT NULL DEFAULT 'signup',
  completed_steps JSONB DEFAULT '[]'::jsonb,
  profile_completion_score INTEGER DEFAULT 0,
  has_selected_concierge BOOLEAN DEFAULT false,
  has_uploaded_photos BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on onboarding_progress
ALTER TABLE public.onboarding_progress ENABLE ROW LEVEL SECURITY;

-- Create policies for onboarding_progress
CREATE POLICY "Users can manage their own onboarding progress"
ON public.onboarding_progress
FOR ALL
USING (auth.uid() = user_id);

-- Add trigger for updated_at
CREATE TRIGGER update_onboarding_progress_updated_at
BEFORE UPDATE ON public.onboarding_progress
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Add indexes for better performance
CREATE INDEX idx_user_concierge_selections_user_id ON public.user_concierge_selections(user_id);
CREATE INDEX idx_user_concierge_selections_personality_id ON public.user_concierge_selections(personality_id);
CREATE INDEX idx_onboarding_progress_user_id ON public.onboarding_progress(user_id);
CREATE INDEX idx_profiles_completion_score ON public.profiles(profile_completion_score);