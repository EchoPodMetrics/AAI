-- Harden security: make user_social_tokens unreadable to clients
-- 1) Drop authenticated SELECT policy
-- 2) Revoke any column-level SELECT grants from authenticated
-- 3) Keep service_role policies as-is

-- Ensure RLS is enabled
ALTER TABLE public.user_social_tokens ENABLE ROW LEVEL SECURITY;

-- Drop the authenticated SELECT policy if it exists
DROP POLICY IF EXISTS "Users can view their own social token metadata" ON public.user_social_tokens;
DROP POLICY IF EXISTS "Users can view their own social tokens" ON public.user_social_tokens;

-- Revoke any lingering privileges from the authenticated role
REVOKE ALL PRIVILEGES ON public.user_social_tokens FROM authenticated;

-- Optional: explicitly ensure no column-level grants remain
REVOKE SELECT (id, user_id, platform, last_rotated_at, updated_at, created_at) ON public.user_social_tokens FROM authenticated;

-- Note: service_role policies already exist and remain unchanged.