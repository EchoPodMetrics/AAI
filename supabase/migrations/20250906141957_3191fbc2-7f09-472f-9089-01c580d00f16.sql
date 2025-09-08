-- Phase 1: Add voice sample columns and storage infrastructure

-- 1. Add voice sample columns to concierge_personalities
ALTER TABLE public.concierge_personalities
  ADD COLUMN IF NOT EXISTS voice_sample_url text,
  ADD COLUMN IF NOT EXISTS voice_sample_generated_at timestamptz;

-- 2. Create storage bucket for voice samples
INSERT INTO storage.buckets (id, name, public) 
VALUES ('persona-voice-samples', 'persona-voice-samples', true)
ON CONFLICT (id) DO NOTHING;

-- 3. Set up storage policies for voice samples
DROP POLICY IF EXISTS "Public read voice samples" ON storage.objects;
DROP POLICY IF EXISTS "Service role write voice samples" ON storage.objects;

-- Public read access for voice samples
CREATE POLICY "Public read voice samples"
ON storage.objects FOR SELECT
USING (bucket_id = 'persona-voice-samples');

-- Service role write access only
CREATE POLICY "Service role write voice samples"
ON storage.objects FOR ALL
USING (bucket_id = 'persona-voice-samples' AND auth.role() = 'service_role')
WITH CHECK (bucket_id = 'persona-voice-samples' AND auth.role() = 'service_role');

-- 4. Update the public view to include voice_sample_url
DROP VIEW IF EXISTS public.concierge_personalities_public;

CREATE VIEW public.concierge_personalities_public AS
SELECT
  id, name, description,
  avatar_url, avatar_emoji,
  voice_id, voice_sample_url,
  service_type, price,
  is_active, is_public
FROM public.concierge_personalities
WHERE is_active = true AND is_public = true;

-- Set security invoker and permissions
ALTER VIEW public.concierge_personalities_public SET (security_invoker = on);
REVOKE ALL ON public.concierge_personalities_public FROM public;
GRANT SELECT ON public.concierge_personalities_public TO anon, authenticated;