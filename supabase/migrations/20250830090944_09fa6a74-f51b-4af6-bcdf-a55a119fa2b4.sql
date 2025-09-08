-- Component #4: Real-time Matching Pipeline - Automated Scheduling

-- Enable pg_cron extension for scheduled tasks
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA extensions;

-- Enable pg_net extension for HTTP requests
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- Create function to schedule daily matching for all active users
CREATE OR REPLACE FUNCTION public.schedule_daily_matching()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Schedule daily refresh for all users who were active in the last 7 days
  INSERT INTO matching_queue (user_id, queue_type, priority, parameters)
  SELECT 
    user_id,
    'daily_refresh',
    CASE 
      WHEN last_active > (now() - interval '1 day') THEN 3  -- High priority for very active users
      WHEN last_active > (now() - interval '3 days') THEN 5  -- Normal priority
      ELSE 7  -- Lower priority for less active users
    END,
    '{"automated": true}'::jsonb
  FROM profiles 
  WHERE last_active > (now() - interval '7 days')
    AND is_verified = true
    AND NOT EXISTS (
      SELECT 1 FROM matching_queue mq 
      WHERE mq.user_id = profiles.user_id 
        AND mq.queue_type = 'daily_refresh'
        AND mq.status IN ('pending', 'processing')
        AND mq.created_at > (now() - interval '12 hours')
    );
    
  -- Log the scheduling activity
  INSERT INTO concierge_activity_log (user_id, action, details)
  VALUES (
    '00000000-0000-0000-0000-000000000000'::uuid, -- System user
    'daily_matching_scheduled',
    jsonb_build_object(
      'timestamp', now(),
      'users_scheduled', (SELECT count(*) FROM matching_queue WHERE created_at > (now() - interval '1 minute'))
    )
  );
END;
$$;

-- Create function to cleanup expired data
CREATE OR REPLACE FUNCTION public.cleanup_expired_data()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Clean up expired candidate pools
  DELETE FROM candidate_pools 
  WHERE expires_at < now();
  
  -- Clean up old completed queue items (keep for 7 days)
  DELETE FROM matching_queue 
  WHERE status = 'completed' 
    AND completed_at < (now() - interval '7 days');
    
  -- Clean up old failed queue items (keep for 3 days)
  DELETE FROM matching_queue 
  WHERE status = 'failed' 
    AND updated_at < (now() - interval '3 days');
    
  -- Clean up old activity logs (keep for 30 days)
  DELETE FROM concierge_activity_log 
  WHERE created_at < (now() - interval '30 days');
    
  -- Clean up old daily allocations (keep for 90 days)
  DELETE FROM daily_match_allocations 
  WHERE allocation_date < (current_date - interval '90 days');
END;
$$;

-- Create function to trigger instant match checking
CREATE OR REPLACE FUNCTION public.check_instant_matches()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Only check for likes, not other interaction types
  IF NEW.interaction_type = 'like' THEN
    -- Insert instant match job with high priority
    INSERT INTO matching_queue (user_id, queue_type, priority, parameters)
    VALUES (
      NEW.user_id,
      'instant_match',
      1, -- Highest priority
      jsonb_build_object('targetUserId', NEW.target_user_id)
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for instant match detection
DROP TRIGGER IF EXISTS trigger_instant_match_check ON public.user_interactions;
CREATE TRIGGER trigger_instant_match_check
  AFTER INSERT ON public.user_interactions
  FOR EACH ROW
  EXECUTE FUNCTION public.check_instant_matches();

-- Create cron job for daily matching (runs at 8 AM every day)
SELECT extensions.cron.schedule(
  'daily-matching-refresh',
  '0 8 * * *', -- 8 AM every day
  $$
  SELECT extensions.net.http_post(
    url := 'https://nqadaptftvvociylxznw.supabase.co/functions/v1/matching-pipeline-processor',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5xYWRhcHRmdHZ2b2NpeWx4em53Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY0OTE3NjIsImV4cCI6MjA3MjA2Nzc2Mn0.UEokJvwFj2X-RK93TkTQwFNYfbuVYJn999zA0VXNHG0"}'::jsonb,
    body := '{"trigger": "daily_schedule"}'::jsonb
  );
  $$
);

-- Create cron job for pipeline processing (runs every 5 minutes)
SELECT extensions.cron.schedule(
  'process-matching-pipeline',
  '*/5 * * * *', -- Every 5 minutes
  $$
  SELECT extensions.net.http_post(
    url := 'https://nqadaptftvvociylxznw.supabase.co/functions/v1/matching-pipeline-processor',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5xYWRhcHRmdHZ2b2NpeWx4em53Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY0OTE3NjIsImV4cCI6MjA3MjA2Nzc2Mn0.UEokJvwFj2X-RK93TkTQwFNYfbuVYJn999zA0VXNHG0"}'::jsonb,
    body := '{"trigger": "pipeline_processor"}'::jsonb
  );
  $$
);

-- Create cron job for cleanup (runs daily at 2 AM)
SELECT extensions.cron.schedule(
  'cleanup-expired-data',
  '0 2 * * *', -- 2 AM every day
  $$
  SELECT public.cleanup_expired_data();
  $$
);

-- Schedule daily matching at startup
SELECT public.schedule_daily_matching();