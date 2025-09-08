-- Public discovery function exposing only safe profile fields
CREATE OR REPLACE FUNCTION public.get_public_profiles(
  _limit integer DEFAULT 20,
  _offset integer DEFAULT 0,
  _search text DEFAULT NULL
)
RETURNS TABLE (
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
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Ensure only authenticated users can call this function
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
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
  FROM public.profiles p
  WHERE p.user_id <> auth.uid()
    AND (
      _search IS NULL OR
      p.display_name ILIKE '%' || _search || '%' OR
      p.location ILIKE '%' || _search || '%'
    )
  ORDER BY p.created_at DESC
  LIMIT _limit
  OFFSET _offset;
END;
$$;

-- Lock down and grant execute explicitly to authenticated role
REVOKE ALL ON FUNCTION public.get_public_profiles(integer, integer, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_profiles(integer, integer, text) TO authenticated;
