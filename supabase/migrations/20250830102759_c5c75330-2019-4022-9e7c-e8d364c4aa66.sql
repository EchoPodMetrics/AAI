-- Drop all existing policies on public_profiles
DROP POLICY IF EXISTS "Public profiles visible to authenticated users" ON public.public_profiles;
DROP POLICY IF EXISTS "Secure profile visibility for matching" ON public.public_profiles;
DROP POLICY IF EXISTS "View interacted profiles" ON public.public_profiles;
DROP POLICY IF EXISTS "View matched profiles" ON public.public_profiles;

-- Create secure, restrictive policies for profile visibility
-- Policy 1: Users can only see profiles that match their preferences and are within reasonable limits
CREATE POLICY "Secure profile visibility for matching"
  ON public.public_profiles
  FOR SELECT
  TO authenticated
  USING (
    -- Don't show user's own profile
    user_id <> auth.uid()
    AND
    -- Only show profiles if user has matching preferences set up
    EXISTS (
      SELECT 1 FROM public.user_matching_preferences ump 
      WHERE ump.user_id = auth.uid()
    )
    AND
    -- Age range check - only show profiles within user's preferred age range
    EXISTS (
      SELECT 1 FROM public.user_matching_preferences ump 
      WHERE ump.user_id = auth.uid()
        AND (public_profiles.age IS NULL OR 
             (public_profiles.age >= COALESCE(ump.age_range_min, 18) 
              AND public_profiles.age <= COALESCE(ump.age_range_max, 99)))
    )
    AND
    -- Limit to prevent mass scraping - only show profiles if user has recent activity
    EXISTS (
      SELECT 1 FROM public.profiles p 
      WHERE p.user_id = auth.uid() 
        AND p.last_active > (now() - interval '7 days')
    )
  );

-- Policy 2: Allow users to see profiles they've already interacted with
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

-- Policy 3: Allow users to see matched profiles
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

-- Create a function to safely get candidate profiles with built-in rate limiting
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
  max_daily_views INTEGER := 50; -- Limit daily profile views
BEGIN
  -- Ensure user is authenticated
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  -- Check daily view limit to prevent scraping
  SELECT COUNT(*) INTO daily_views
  FROM public.user_interactions ui
  WHERE ui.user_id = auth.uid() 
    AND ui.interaction_type = 'view'
    AND ui.created_at > (now() - interval '24 hours');
    
  IF daily_views >= max_daily_views THEN
    RAISE EXCEPTION 'Daily profile view limit reached. Please try again tomorrow.';
  END IF;

  -- Get user's matching preferences
  SELECT * INTO user_prefs
  FROM public.user_matching_preferences ump
  WHERE ump.user_id = auth.uid();
  
  IF user_prefs IS NULL THEN
    RAISE EXCEPTION 'Please set up your matching preferences first';
  END IF;

  -- Return filtered candidates with strict limits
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
    -- Age range filter
    AND (p.age IS NULL OR 
         (p.age >= COALESCE(user_prefs.age_range_min, 18) 
          AND p.age <= COALESCE(user_prefs.age_range_max, 99)))
    -- Exclude already viewed profiles
    AND NOT EXISTS (
      SELECT 1 FROM public.user_interactions ui
      WHERE ui.user_id = auth.uid() 
        AND ui.target_user_id = p.user_id
        AND ui.interaction_type = 'view'
    )
    -- Only show active users
    AND EXISTS (
      SELECT 1 FROM public.profiles prof
      WHERE prof.user_id = p.user_id 
        AND prof.last_active > (now() - interval '30 days')
    )
  ORDER BY RANDOM() -- Randomize to prevent predictable scraping patterns
  LIMIT LEAST(_limit, 10) -- Hard cap at 10 profiles per request
  OFFSET _offset;
END;
$$;

-- Replace the insecure get_public_profiles function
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
  -- Redirect to the secure function for safety
  -- This maintains backward compatibility while enforcing security
  RETURN QUERY SELECT * FROM public.get_candidate_profiles(_limit, _offset);
END;
$$;

-- Create a function to log profile views and enforce rate limiting
CREATE OR REPLACE FUNCTION public.log_profile_view(target_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  daily_views INTEGER;
  max_daily_views INTEGER := 50;
BEGIN
  -- Ensure user is authenticated
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;
  
  -- Check if target user exists and is not the same as current user
  IF target_user_id = auth.uid() THEN
    RETURN false;
  END IF;
  
  -- Check daily view limit
  SELECT COUNT(*) INTO daily_views
  FROM public.user_interactions ui
  WHERE ui.user_id = auth.uid() 
    AND ui.interaction_type = 'view'
    AND ui.created_at > (now() - interval '24 hours');
    
  IF daily_views >= max_daily_views THEN
    RAISE EXCEPTION 'Daily profile view limit reached';
  END IF;
  
  -- Log the view (only if not already viewed today)
  INSERT INTO public.user_interactions (user_id, target_user_id, interaction_type, interaction_data)
  SELECT auth.uid(), target_user_id, 'view', jsonb_build_object('timestamp', now())
  WHERE NOT EXISTS (
    SELECT 1 FROM public.user_interactions ui
    WHERE ui.user_id = auth.uid() 
      AND ui.target_user_id = target_user_id
      AND ui.interaction_type = 'view'
      AND ui.created_at > (now() - interval '24 hours')
  );
  
  RETURN true;
END;
$$;