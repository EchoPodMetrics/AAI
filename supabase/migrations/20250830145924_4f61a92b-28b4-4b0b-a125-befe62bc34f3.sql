-- Strengthen security while allowing user self-service for social tokens
-- 1) Keep service_role-only access for INSERT/UPDATE/SELECT to protect secrets
-- 2) Allow authenticated users to DELETE their own tokens (revoke access)
-- 3) Ensure users can view token status via existing RPC function

-- Make sure RLS is enabled (idempotent)
ALTER TABLE public.user_social_tokens ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to delete their own tokens
DROP POLICY IF EXISTS "Users can delete their own social tokens" ON public.user_social_tokens;
CREATE POLICY "Users can delete their own social tokens"
ON public.user_social_tokens
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- Ensure users can call the status function (does not expose raw tokens)
GRANT EXECUTE ON FUNCTION public.get_user_social_token_status() TO authenticated;