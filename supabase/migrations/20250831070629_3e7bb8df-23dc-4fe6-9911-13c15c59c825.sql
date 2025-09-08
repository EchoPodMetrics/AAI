-- Check and fix auth settings to ensure email confirmation works properly
DO $$
BEGIN
  -- Log current auth settings for debugging
  RAISE NOTICE 'Checking auth configuration...';
  
  -- Note: We cannot directly modify auth.config from SQL as it's managed by Supabase dashboard
  -- This is a diagnostic query to understand current state
  
  -- Check if there are any unconfirmed users who should be confirmed
  IF EXISTS (
    SELECT 1 FROM auth.users 
    WHERE email_confirmed_at IS NULL 
    AND created_at > now() - interval '1 hour'
  ) THEN
    RAISE NOTICE 'Found recent unconfirmed users - email confirmation may be required in settings';
  END IF;
  
  -- Check for recent signups
  IF EXISTS (
    SELECT 1 FROM auth.users 
    WHERE created_at > now() - interval '1 hour'
  ) THEN
    RAISE NOTICE 'Recent signups detected';
  ELSE
    RAISE NOTICE 'No recent signups found';
  END IF;
END$$;