-- Drop ALL existing policies on public_profiles to start fresh
DROP POLICY IF EXISTS "Public profiles visible to authenticated users" ON public.public_profiles;
DROP POLICY IF EXISTS "Users can insert their public profile" ON public.public_profiles;
DROP POLICY IF EXISTS "Users can update their public profile" ON public.public_profiles;
DROP POLICY IF EXISTS "Secure profile visibility for matching" ON public.public_profiles;
DROP POLICY IF EXISTS "View interacted profiles" ON public.public_profiles;
DROP POLICY IF EXISTS "View matched profiles" ON public.public_profiles;

-- Recreate essential policies with security restrictions
-- Policy 1: Allow users to insert/update their own profile
CREATE POLICY "Users can manage own public profile"
  ON public.public_profiles
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Policy 2: Secure profile visibility - only show relevant matches
CREATE POLICY "Secure matching visibility"
  ON public.public_profiles
  FOR SELECT
  TO authenticated
  USING (
    -- Don't show user's own profile
    user_id <> auth.uid()
    AND
    -- Only show if user has matching preferences configured
    EXISTS (
      SELECT 1 FROM public.user_matching_preferences ump 
      WHERE ump.user_id = auth.uid()
    )
    AND
    -- Age range compatibility check
    EXISTS (
      SELECT 1 FROM public.user_matching_preferences ump 
      WHERE ump.user_id = auth.uid()
        AND (public_profiles.age IS NULL OR 
             (public_profiles.age >= COALESCE(ump.age_range_min, 18) 
              AND public_profiles.age <= COALESCE(ump.age_range_max, 99)))
    )
    AND
    -- Only show if requesting user is active (prevent dormant account scraping)
    EXISTS (
      SELECT 1 FROM public.profiles p 
      WHERE p.user_id = auth.uid() 
        AND p.last_active > (now() - interval '7 days')
    )
  );

-- Policy 3: Allow viewing previously interacted profiles
CREATE POLICY "View interacted profiles"
  ON public.public_profiles
  FOR SELECT
  TO authenticated
  USING (
    user_id <> auth.uid()
    AND
    EXISTS (
      SELECT 1 FROM public.user_interactions ui
      WHERE ui.user_id = auth.uid() 
        AND ui.target_user_id = public_profiles.user_id
    )
  );

-- Policy 4: Allow viewing matched profiles
CREATE POLICY "View matched profiles"
  ON public.public_profiles
  FOR SELECT
  TO authenticated
  USING (
    user_id <> auth.uid()
    AND
    EXISTS (
      SELECT 1 FROM public.matches m
      WHERE (m.user1_id = auth.uid() AND m.user2_id = public_profiles.user_id)
         OR (m.user2_id = auth.uid() AND m.user1_id = public_profiles.user_id)
    )
  );

-- Create secure candidate retrieval function with rate limiting
CREATE OR REPLACE FUNCTION public.get_candidate_profiles(
  _limit integer DEFAULT 10,
  _offset integer DEFAULT 0
)
RETURNS TABLE(
  user_id uuid,
  display_name text,
  age integer,
  location text,
  bio text,
  photos text[],
  interests text[],
  mbti_type text,
  love_language text,
  education_level text,
  profession text,
  height integer,
  body_type text,
  smoking_preference text,
  drinking_preference text,
  exercise_frequency text,
  languages_spoken text[]
)
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  user_prefs RECORD;
  daily_views INTEGER;
  max_daily_views INTEGER := 50;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  -- Rate limiting check
  SELECT COUNT(*) INTO daily_views
  FROM public.user_interactions ui
  WHERE ui.user_id = auth.uid() 
    AND ui.interaction_type = 'view'
    AND ui.created_at > (now() - interval '24 hours');
    
  IF daily_views >= max_daily_views THEN
    RAISE EXCEPTION 'Daily view limit exceeded. Try again tomorrow.';
  END IF;

  -- Require matching preferences
  SELECT * INTO user_prefs
  FROM public.user_matching_preferences ump
  WHERE ump.user_id = auth.uid();
  
  IF user_prefs IS NULL THEN
    RAISE EXCEPTION 'Set up matching preferences first';
  END IF;

  RETURN QUERY
  SELECT 
    p.user_id,
    p.display_name,
    p.age,
    p.location,
    p.bio,
    COALESCE(p.photos, ARRAY[]::text[]),
    COALESCE(p.interests, ARRAY[]::text[]),
    p.mbti_type,
    p.love_language,
    p.education_level,
    p.profession,
    p.height,
    p.body_type,
    p.smoking_preference,
    p.drinking_preference,
    p.exercise_frequency,
    COALESCE(p.languages_spoken, ARRAY[]::text[])
  FROM public.public_profiles p
  WHERE p.user_id <> auth.uid()
    AND (p.age IS NULL OR 
         (p.age >= COALESCE(user_prefs.age_range_min, 18) 
          AND p.age <= COALESCE(user_prefs.age_range_max, 99)))
    AND NOT EXISTS (
      SELECT 1 FROM public.user_interactions ui
      WHERE ui.user_id = auth.uid() 
        AND ui.target_user_id = p.user_id
        AND ui.interaction_type = 'view'
    )
    AND EXISTS (
      SELECT 1 FROM public.profiles prof
      WHERE prof.user_id = p.user_id 
        AND prof.last_active > (now() - interval '30 days')
    )
  ORDER BY RANDOM()
  LIMIT LEAST(_limit, 10)
  OFFSET _offset;
END;
$$;

-- Update existing function to use secure implementation
CREATE OR REPLACE FUNCTION public.get_public_profiles(
  _limit integer DEFAULT 10,
  _offset integer DEFAULT 0,
  _search text DEFAULT NULL
)
RETURNS TABLE(
  user_id uuid,
  display_name text,
  age integer,
  location text,
  bio text,
  photos text[],
  interests text[],
  mbti_type text,
  love_language text,
  education_level text,
  profession text,
  height integer,
  body_type text,
  smoking_preference text,
  drinking_preference text,
  exercise_frequency text,
  languages_spoken text[]
)
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  -- Redirect to secure implementation
  RETURN QUERY SELECT * FROM public.get_candidate_profiles(_limit, _offset);
END;
$$;