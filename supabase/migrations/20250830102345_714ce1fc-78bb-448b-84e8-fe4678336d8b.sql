-- 1) Create public_profiles table with only safe, public fields
CREATE TABLE IF NOT EXISTS public.public_profiles (
  user_id uuid PRIMARY KEY,
  display_name text,
  age integer,
  location text,
  bio text,
  photos text[] DEFAULT ARRAY[]::text[],
  interests text[] DEFAULT ARRAY[]::text[],
  mbti_type text,
  love_language text,
  education_level text,
  profession text,
  height integer,
  body_type text,
  smoking_preference text,
  drinking_preference text,
  exercise_frequency text,
  languages_spoken text[] DEFAULT ARRAY[]::text[],
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Enable RLS on public_profiles
ALTER TABLE public.public_profiles ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist before creating new ones
DROP POLICY IF EXISTS "Public profiles visible to authenticated users" ON public.public_profiles;
DROP POLICY IF EXISTS "Users can insert their public profile" ON public.public_profiles;
DROP POLICY IF EXISTS "Users can update their public profile" ON public.public_profiles;

-- Allow any authenticated user to read public profiles
CREATE POLICY "Public profiles visible to authenticated users"
  ON public.public_profiles
  FOR SELECT
  TO authenticated
  USING (true);

-- Allow users to insert/update their own public profile (trigger will use same session)
CREATE POLICY "Users can insert their public profile"
  ON public.public_profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their public profile"
  ON public.public_profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- 2) Create sync trigger to keep public_profiles in sync with profiles
CREATE OR REPLACE FUNCTION public.sync_public_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    DELETE FROM public.public_profiles WHERE user_id = OLD.user_id;
    RETURN OLD;
  ELSE
    INSERT INTO public.public_profiles (
      user_id,
      display_name,
      age,
      location,
      bio,
      photos,
      interests,
      mbti_type,
      love_language,
      education_level,
      profession,
      height,
      body_type,
      smoking_preference,
      drinking_preference,
      exercise_frequency,
      languages_spoken,
      updated_at
    ) VALUES (
      NEW.user_id,
      NEW.display_name,
      NEW.age,
      NEW.location,
      NEW.bio,
      COALESCE(NEW.photos, ARRAY[]::text[]),
      COALESCE(NEW.interests, ARRAY[]::text[]),
      NEW.mbti_type,
      NEW.love_language,
      NEW.education_level,
      NEW.profession,
      NEW.height,
      NEW.body_type,
      NEW.smoking_preference,
      NEW.drinking_preference,
      NEW.exercise_frequency,
      COALESCE(NEW.languages_spoken, ARRAY[]::text[]),
      now()
    )
    ON CONFLICT (user_id) DO UPDATE SET
      display_name = EXCLUDED.display_name,
      age = EXCLUDED.age,
      location = EXCLUDED.location,
      bio = EXCLUDED.bio,
      photos = EXCLUDED.photos,
      interests = EXCLUDED.interests,
      mbti_type = EXCLUDED.mbti_type,
      love_language = EXCLUDED.love_language,
      education_level = EXCLUDED.education_level,
      profession = EXCLUDED.profession,
      height = EXCLUDED.height,
      body_type = EXCLUDED.body_type,
      smoking_preference = EXCLUDED.smoking_preference,
      drinking_preference = EXCLUDED.drinking_preference,
      exercise_frequency = EXCLUDED.exercise_frequency,
      languages_spoken = EXCLUDED.languages_spoken,
      updated_at = now();
    RETURN NEW;
  END IF;
END;
$$;

-- Ensure triggers exist on profiles
DROP TRIGGER IF EXISTS profiles_sync_public_profile_insert_update ON public.profiles;
CREATE TRIGGER profiles_sync_public_profile_insert_update
  AFTER INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.sync_public_profile();

DROP TRIGGER IF EXISTS profiles_sync_public_profile_delete ON public.profiles;
CREATE TRIGGER profiles_sync_public_profile_delete
  AFTER DELETE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.sync_public_profile();

-- 3) Update existing RPC to use the new public_profiles table
CREATE OR REPLACE FUNCTION public.get_public_profiles(
  _limit integer DEFAULT 20,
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
  FROM public.public_profiles p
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