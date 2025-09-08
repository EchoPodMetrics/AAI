-- Create user roles system for admin access (if not exists)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_role') THEN
        CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');
    END IF;
END$$;

-- Create user_roles table if not exists
CREATE TABLE IF NOT EXISTS public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL,
    UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Security definer function to check roles (prevents RLS recursion)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Create matches table for First-Date Reveal system
CREATE TABLE IF NOT EXISTS public.user_matches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_a UUID NOT NULL,
    user_b UUID NOT NULL,
    status TEXT DEFAULT 'matched' CHECK (status IN ('matched', 'met_in_person', 'revealed')),
    a_confirm_met BOOLEAN DEFAULT FALSE,
    b_confirm_met BOOLEAN DEFAULT FALSE,
    matched_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    revealed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE (user_a, user_b)
);

ALTER TABLE public.user_matches ENABLE ROW LEVEL SECURITY;

-- Audit table for photo access logging
CREATE TABLE IF NOT EXISTS public.photo_access_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    target_user_id UUID,
    match_id UUID,
    action TEXT NOT NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

ALTER TABLE public.photo_access_log ENABLE ROW LEVEL SECURITY;

-- Create public_profiles view for safe discovery (no PII)
CREATE OR REPLACE VIEW public.public_profiles AS
SELECT 
    user_id,
    cloaked_name,
    age,
    location,
    profession,
    interests,
    profile_completion_score
FROM public.profiles
WHERE profile_completion_score > 30;

-- Grant access to authenticated users for the view
GRANT SELECT ON public.public_profiles TO authenticated;

-- Update profiles table RLS policies - OWNER ONLY
DROP POLICY IF EXISTS "Authenticated users can view profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can view their own profile only" ON public.profiles;
CREATE POLICY "Users can view their own profile only"
ON public.profiles
FOR SELECT 
USING (auth.uid() = user_id);

-- Restrict system/internal tables to admin only
DROP POLICY IF EXISTS "Authenticated users can view launch metrics" ON public.launch_metrics;
DROP POLICY IF EXISTS "Admin only access to launch metrics" ON public.launch_metrics;
CREATE POLICY "Admin only access to launch metrics"
ON public.launch_metrics
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Authenticated users can view flow validation results" ON public.flow_validation_results;
DROP POLICY IF EXISTS "Admin only access to flow validation" ON public.flow_validation_results;
CREATE POLICY "Admin only access to flow validation"
ON public.flow_validation_results
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Authenticated users can view soft launch metrics" ON public.soft_launch_metrics;
DROP POLICY IF EXISTS "Admin only access to soft launch metrics" ON public.soft_launch_metrics;
CREATE POLICY "Admin only access to soft launch metrics"
ON public.soft_launch_metrics
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Authenticated users can view launch phases" ON public.launch_phases;
DROP POLICY IF EXISTS "Admin only access to launch phases" ON public.launch_phases;
CREATE POLICY "Admin only access to launch phases"
ON public.launch_phases
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Authenticated users can view system integrations health" ON public.system_integrations_health;
DROP POLICY IF EXISTS "Admin only access to system integrations health" ON public.system_integrations_health;
CREATE POLICY "Admin only access to system integrations health"
ON public.system_integrations_health
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- User matches policies - participants only
DROP POLICY IF EXISTS "Users can view matches they participate in" ON public.user_matches;
CREATE POLICY "Users can view matches they participate in"
ON public.user_matches
FOR SELECT 
USING (auth.uid() = user_a OR auth.uid() = user_b);

DROP POLICY IF EXISTS "Users can update matches they participate in" ON public.user_matches;
CREATE POLICY "Users can update matches they participate in"
ON public.user_matches
FOR UPDATE
USING (auth.uid() = user_a OR auth.uid() = user_b)
WITH CHECK (auth.uid() = user_a OR auth.uid() = user_b);

-- Photo access log policies
DROP POLICY IF EXISTS "Users can view their own access logs" ON public.photo_access_log;
CREATE POLICY "Users can view their own access logs"
ON public.photo_access_log
FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Service role can manage all access logs" ON public.photo_access_log;
CREATE POLICY "Service role can manage all access logs"
ON public.photo_access_log
FOR ALL
USING (true);

-- User roles policies
DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;
CREATE POLICY "Users can view their own roles"
ON public.user_roles
FOR SELECT
USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Admin can manage all roles" ON public.user_roles;
CREATE POLICY "Admin can manage all roles"
ON public.user_roles
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- Remove public access from existing policies that are too permissive
DROP POLICY IF EXISTS "Anyone can view active subscription plans" ON public.subscription_plans;
DROP POLICY IF EXISTS "Authenticated users can view active subscription plans" ON public.subscription_plans;
CREATE POLICY "Authenticated users can view active subscription plans"
ON public.subscription_plans
FOR SELECT
TO authenticated
USING (is_active = true);

-- Make profile-photos bucket private
UPDATE storage.buckets 
SET public = false 
WHERE id = 'profile-photos';

-- Drop existing storage policies and create new private ones
DROP POLICY IF EXISTS "Profile photos are publicly accessible" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload profile photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can update profile photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload their own profile photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own profile photos" ON storage.objects;
DROP POLICY IF EXISTS "Profile photos private access only" ON storage.objects;

-- Only allow access through signed URLs (block all direct access)
CREATE POLICY "Profile photos private access only"
ON storage.objects
FOR SELECT
USING (bucket_id = 'profile-photos' AND false);

-- Allow users to manage their own photos
CREATE POLICY "Users can upload their own profile photos"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'profile-photos' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their own profile photos"
ON storage.objects
FOR DELETE
USING (
  bucket_id = 'profile-photos' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);