-- Tighten RLS on user_profiles to prevent data harvesting
-- Keep self-access, remove broad visibility to other verified profiles

-- Ensure RLS is enabled (no-op if already enabled)
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;

-- Drop overly permissive policy allowing any authenticated user to read other verified profiles
DROP POLICY IF EXISTS "Users can view other verified profiles" ON public.user_profiles;

-- Optional: ensure self-view policy remains (recreate defensively with correct condition)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' AND tablename = 'user_profiles' AND policyname = 'Users can view their own profile'
  ) THEN
    CREATE POLICY "Users can view their own profile"
    ON public.user_profiles
    FOR SELECT
    USING (auth.uid() = user_id);
  END IF;
END$$;

-- Audit note: Other-people visibility should be handled via public.public_profiles with stricter policies
-- No further grants are added here to keep user_profiles private to owners only.