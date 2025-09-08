-- Idempotent: add cloaked_name to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS cloaked_name TEXT;

-- Create concierge_personalities table (if missing)
CREATE TABLE IF NOT EXISTS public.concierge_personalities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  traits JSONB DEFAULT '[]',
  avatar_url TEXT,
  voice_id TEXT,
  service_type TEXT DEFAULT 'dating_coach',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.concierge_personalities ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "Anyone can view active personalities" ON public.concierge_personalities FOR SELECT USING (is_active = true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Create concierge_activity_log table (if missing)
CREATE TABLE IF NOT EXISTS public.concierge_activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL,
  description TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.concierge_activity_log ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "Users can view their own activity" ON public.concierge_activity_log FOR SELECT USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Create content_moderation_queue table (if missing)
CREATE TABLE IF NOT EXISTS public.content_moderation_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content_type TEXT NOT NULL,
  content_id TEXT,
  content_text TEXT,
  violation_types JSONB DEFAULT '[]',
  moderation_status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.content_moderation_queue ENABLE ROW LEVEL SECURITY;
DO $$ BEGIN
  CREATE POLICY "Users can view their own moderation items" ON public.content_moderation_queue FOR SELECT USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- RPC used by ConciergePayAsYouGo
CREATE OR REPLACE FUNCTION public.get_pending_concierge_charges(user_uuid UUID)
RETURNS TABLE(id UUID, amount INTEGER, description TEXT, created_at TIMESTAMPTZ)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  RETURN QUERY SELECT gen_random_uuid(), 0, 'No pending charges', now() WHERE false;
END; $$;

-- Update social token status RPC to return has_access_token as expected by UI
CREATE OR REPLACE FUNCTION public.get_user_social_token_status(user_uuid UUID)
RETURNS TABLE(platform TEXT, status TEXT, has_access_token BOOLEAN)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  RETURN QUERY
  SELECT usc.platform, usc.status, (usc.connection_data IS NOT NULL) AS has_access_token
  FROM public.user_social_connections usc
  WHERE usc.user_id = user_uuid;
END; $$;

-- Seed sample personalities only if table empty
INSERT INTO public.concierge_personalities (name, description, traits, service_type, is_active)
SELECT 'Sophia - The Supportive Coach', 'Warm, empathetic, and encouraging dating coach', '["Supportive","Empathetic","Encouraging","Warm"]', 'dating_coach', true
WHERE NOT EXISTS (SELECT 1 FROM public.concierge_personalities);
