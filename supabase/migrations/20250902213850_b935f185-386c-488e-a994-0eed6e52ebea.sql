-- Secure profiles: restrict reads to authenticated users only
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Remove public read access
DROP POLICY IF EXISTS "Profiles are viewable by everyone" ON public.profiles;

-- Allow only authenticated users to read profiles
CREATE POLICY "Authenticated users can view profiles"
ON public.profiles
FOR SELECT
TO authenticated
USING (true);
