-- Add narrowly-scoped SELECT access for users on their own social tokens
-- 1) Keep existing service_role-only full access
-- 2) Allow authenticated users to SELECT only metadata columns on their own rows

ALTER TABLE public.user_social_tokens ENABLE ROW LEVEL SECURITY;

-- Row filter policy for SELECT
DROP POLICY IF EXISTS "Users can view their own social token metadata" ON public.user_social_tokens;
CREATE POLICY "Users can view their own social token metadata"
ON public.user_social_tokens
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Restrict column-level access: grant only safe metadata columns
REVOKE ALL ON public.user_social_tokens FROM authenticated;
GRANT SELECT (id, user_id, platform, last_rotated_at, updated_at, created_at)
ON public.user_social_tokens TO authenticated;

-- Note: access_token and refresh_token remain hidden from authenticated users.
-- Users can still get status via RPC public.get_user_social_token_status()