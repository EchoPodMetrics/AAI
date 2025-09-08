-- Provide user-scoped, non-sensitive access via a SECURITY DEFINER function
CREATE OR REPLACE FUNCTION public.get_user_social_token_status()
RETURNS TABLE (
  platform TEXT,
  has_access_token BOOLEAN,
  last_rotated_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ
)
LANGUAGE sql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT 
    t.platform,
    (t.access_token IS NOT NULL) AS has_access_token,
    t.last_rotated_at,
    t.updated_at,
    t.created_at
  FROM public.user_social_tokens t
  WHERE t.user_id = auth.uid();
$$;

-- Ensure only authenticated users can execute (PUBLIC already can by default, but we make it explicit)
REVOKE ALL ON FUNCTION public.get_user_social_token_status() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_user_social_token_status() TO authenticated;