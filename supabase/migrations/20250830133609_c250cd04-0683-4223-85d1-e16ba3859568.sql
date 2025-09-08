-- 1) Create secure table for sensitive social tokens
CREATE TABLE IF NOT EXISTS public.user_social_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  platform TEXT NOT NULL,
  access_token TEXT NOT NULL,
  refresh_token TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_rotated_at TIMESTAMPTZ,
  UNIQUE (user_id, platform)
);

-- Enable RLS
ALTER TABLE public.user_social_tokens ENABLE ROW LEVEL SECURITY;

-- Only service role can manage tokens
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname='public' AND tablename='user_social_tokens' AND policyname='service_role_insert_user_social_tokens')
  THEN
    CREATE POLICY "service_role_insert_user_social_tokens" ON public.user_social_tokens
    FOR INSERT WITH CHECK (auth.role() = 'service_role');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname='public' AND tablename='user_social_tokens' AND policyname='service_role_update_user_social_tokens')
  THEN
    CREATE POLICY "service_role_update_user_social_tokens" ON public.user_social_tokens
    FOR UPDATE USING (auth.role() = 'service_role');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname='public' AND tablename='user_social_tokens' AND policyname='service_role_delete_user_social_tokens')
  THEN
    CREATE POLICY "service_role_delete_user_social_tokens" ON public.user_social_tokens
    FOR DELETE USING (auth.role() = 'service_role');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname='public' AND tablename='user_social_tokens' AND policyname='service_role_select_user_social_tokens')
  THEN
    CREATE POLICY "service_role_select_user_social_tokens" ON public.user_social_tokens
    FOR SELECT USING (auth.role() = 'service_role');
  END IF;
END $$;

-- 2) Migrate existing tokens from user_social_connections
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_schema='public' AND table_name='user_social_connections' AND column_name='access_token'
  ) THEN
    INSERT INTO public.user_social_tokens (user_id, platform, access_token, refresh_token, created_at, updated_at)
    SELECT user_id, platform, access_token, refresh_token, created_at, updated_at
    FROM public.user_social_connections
    WHERE access_token IS NOT NULL OR refresh_token IS NOT NULL;
  END IF;
END $$;

-- 3) Drop sensitive columns from user_social_connections
DO $$ BEGIN
  IF EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_schema='public' AND table_name='user_social_connections' AND column_name='access_token'
  ) THEN
    ALTER TABLE public.user_social_connections DROP COLUMN access_token;
  END IF;
  IF EXISTS (
    SELECT 1 
    FROM information_schema.columns 
    WHERE table_schema='public' AND table_name='user_social_connections' AND column_name='refresh_token'
  ) THEN
    ALTER TABLE public.user_social_connections DROP COLUMN refresh_token;
  END IF;
END $$;

-- 4) Helpful indexes
CREATE INDEX IF NOT EXISTS idx_user_social_tokens_user_platform ON public.user_social_tokens(user_id, platform);
