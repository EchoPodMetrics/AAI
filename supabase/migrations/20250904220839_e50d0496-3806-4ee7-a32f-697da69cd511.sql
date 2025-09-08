-- Create user roles system for admin access
CREATE TYPE public.app_role AS ENUM ('admin', 'moderator', 'user');

CREATE TABLE public.user_roles (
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
CREATE TABLE public.user_matches (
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
CREATE TABLE public.photo_access_log (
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
WHERE profile_completion_score > 30; -- Only show reasonably complete profiles

-- Grant access to authenticated users for the view
GRANT SELECT ON public.public_profiles TO authenticated;

-- Update profiles table RLS policies - OWNER ONLY
DROP POLICY IF EXISTS "Authenticated users can view profiles" ON public.profiles;
CREATE POLICY "Users can view their own profile only"
ON public.profiles
FOR SELECT 
USING (auth.uid() = user_id);

-- Restrict system/internal tables to admin only
CREATE POLICY "Admin only access to launch metrics"
ON public.launch_metrics
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admin only access to flow validation"
ON public.flow_validation_results
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admin only access to soft launch metrics"
ON public.soft_launch_metrics
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admin only access to launch phases"
ON public.launch_phases
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admin only access to system integrations health"
ON public.system_integrations_health
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- User matches policies - participants only
CREATE POLICY "Users can view matches they participate in"
ON public.user_matches
FOR SELECT 
USING (auth.uid() = user_a OR auth.uid() = user_b);

CREATE POLICY "Users can update matches they participate in"
ON public.user_matches
FOR UPDATE
USING (auth.uid() = user_a OR auth.uid() = user_b)
WITH CHECK (auth.uid() = user_a OR auth.uid() = user_b);

-- Photo access log policies
CREATE POLICY "Users can view their own access logs"
ON public.photo_access_log
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage all access logs"
ON public.photo_access_log
FOR ALL
USING (true);

-- User roles policies
CREATE POLICY "Users can view their own roles"
ON public.user_roles
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Admin can manage all roles"
ON public.user_roles
FOR ALL
USING (public.has_role(auth.uid(), 'admin'));

-- Remove public access from existing policies that are too permissive
DROP POLICY IF EXISTS "Anyone can view active subscription plans" ON public.subscription_plans;
CREATE POLICY "Authenticated users can view active subscription plans"
ON public.subscription_plans
FOR SELECT
TO authenticated
USING (is_active = true);

-- Harden existing functions to require authentication
CREATE OR REPLACE FUNCTION public.get_or_create_conversation(user1_id UUID, user2_id UUID)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  conv_id UUID;
BEGIN
  -- Check authentication
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;
  
  -- Check that the caller is one of the participants
  IF auth.uid() != user1_id AND auth.uid() != user2_id THEN
    RAISE EXCEPTION 'Access denied: not a conversation participant';
  END IF;

  -- Try to find existing conversation
  SELECT id INTO conv_id
  FROM public.conversations
  WHERE (participant_1_id = user1_id AND participant_2_id = user2_id)
     OR (participant_1_id = user2_id AND participant_2_id = user1_id)
  LIMIT 1;

  -- If no conversation found, create one
  IF conv_id IS NULL THEN
    INSERT INTO public.conversations (participant_1_id, participant_2_id)
    VALUES (LEAST(user1_id, user2_id), GREATEST(user1_id, user2_id))
    RETURNING id INTO conv_id;
  END IF;

  RETURN conv_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.track_concierge_usage(target_user_id UUID, tier_name TEXT, request_cost NUMERIC DEFAULT 0.00)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  daily_limit INTEGER := 50;
  current_usage INTEGER := 0;
BEGIN
  -- Check authentication
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;
  
  -- Only allow users to track their own usage
  IF auth.uid() != target_user_id THEN
    RAISE EXCEPTION 'Access denied: can only track own usage';
  END IF;

  -- Set usage limits based on tier
  CASE tier_name
    WHEN 'Essential Concierge' THEN daily_limit := 20;
    WHEN 'Premium Concierge' THEN daily_limit := 100;
    WHEN 'Elite Concierge' THEN daily_limit := 300;
    WHEN 'Platinum Concierge' THEN daily_limit := 1000;
    ELSE daily_limit := 5;
  END CASE;

  -- Get current daily usage
  SELECT COUNT(*)
  INTO current_usage
  FROM public.concierge_activity_log
  WHERE user_id = target_user_id
    AND created_at >= CURRENT_DATE
    AND created_at < CURRENT_DATE + INTERVAL '1 day';

  -- Check if under limit
  IF current_usage >= daily_limit THEN
    RETURN FALSE;
  END IF;

  -- Log the usage
  INSERT INTO public.concierge_activity_log (
    user_id,
    activity_type,
    description,
    metadata
  ) VALUES (
    target_user_id,
    'usage_tracking',
    'Concierge usage tracked',
    jsonb_build_object(
      'tier', tier_name,
      'daily_usage', current_usage + 1,
      'daily_limit', daily_limit,
      'request_cost', request_cost
    )
  );

  RETURN TRUE;
END;
$$;

-- Make profile-photos bucket private
UPDATE storage.buckets 
SET public = false 
WHERE id = 'profile-photos';

-- Private storage policies for profile photos
DROP POLICY IF EXISTS "Profile photos are publicly accessible" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload profile photos" ON storage.objects;
DROP POLICY IF EXISTS "Users can update profile photos" ON storage.objects;

-- Only allow access through signed URLs
CREATE POLICY "Profile photos private access only"
ON storage.objects
FOR SELECT
USING (bucket_id = 'profile-photos' AND false); -- Block all direct access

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

-- Update trigger for matches
CREATE OR REPLACE FUNCTION public.update_match_timestamp()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_user_matches_timestamp
  BEFORE UPDATE ON public.user_matches
  FOR EACH ROW
  EXECUTE FUNCTION public.update_match_timestamp();