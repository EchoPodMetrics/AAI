-- Remove remaining authenticated user access to user_social_tokens
-- The DELETE policy still allows users to access the table

DROP POLICY IF EXISTS "Users can delete their own social tokens" ON public.user_social_tokens;

-- Now ONLY service_role has any access to this table
-- Users can still check token status via the RPC function get_user_social_token_status