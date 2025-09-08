-- Fix security issue: Set search_path for functions
DROP FUNCTION IF EXISTS public.update_updated_at_column();
DROP FUNCTION IF EXISTS get_user_social_token_status(UUID);

-- Recreate the update function with proper search_path
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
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

-- Recreate the social token status function with proper search_path  
CREATE OR REPLACE FUNCTION get_user_social_token_status(user_uuid UUID)
RETURNS TABLE(platform TEXT, status TEXT, has_token BOOLEAN) 
LANGUAGE plpgsql 
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    usc.platform,
    usc.status,
    (usc.connection_data IS NOT NULL) as has_token
  FROM user_social_connections usc
  WHERE usc.user_id = user_uuid;
END;
$$;