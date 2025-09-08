-- Fix security warning: Set search_path for all functions without it
-- This prevents SQL injection through function search path manipulation

-- Update all functions to have explicit search_path
ALTER FUNCTION public.update_subscribers_updated_at() SET search_path = 'public';
ALTER FUNCTION public.get_published_content(text) SET search_path = 'public';
ALTER FUNCTION public.get_user_announcements(uuid) SET search_path = 'public';
ALTER FUNCTION public.change_personality_with_charging(uuid, text, text) SET search_path = 'public';
ALTER FUNCTION public.track_feature_usage(uuid, text, interval, boolean) SET search_path = 'public';
ALTER FUNCTION public.end_user_session(text) SET search_path = 'public';
ALTER FUNCTION public.get_public_profiles(integer, integer, text) SET search_path = 'public';
ALTER FUNCTION public.calculate_finder_fee(numeric) SET search_path = 'public';
ALTER FUNCTION public.record_db_performance() SET search_path = 'public';
ALTER FUNCTION public.sync_public_profile() SET search_path = 'public';
ALTER FUNCTION public.send_reengagement_notifications() SET search_path = 'public';
ALTER FUNCTION public.log_profile_view(uuid) SET search_path = 'public';
ALTER FUNCTION public.update_user_presence(uuid, text, text) SET search_path = 'public';
ALTER FUNCTION public.cleanup_old_webrtc_signals() SET search_path = 'public';
ALTER FUNCTION public.get_conversation_presence(uuid) SET search_path = 'public';
ALTER FUNCTION public.get_candidate_profiles(integer, integer) SET search_path = 'public';
ALTER FUNCTION public.handle_user_interaction_notification() SET search_path = 'public';
ALTER FUNCTION public.handle_new_message_notification() SET search_path = 'public';
ALTER FUNCTION public.handle_new_match_notification() SET search_path = 'public';
ALTER FUNCTION public.send_daily_summary_notifications() SET search_path = 'public';
ALTER FUNCTION public.update_profile_completion_score() SET search_path = 'public';
ALTER FUNCTION public.track_concierge_usage(uuid, text, numeric) SET search_path = 'public';
ALTER FUNCTION public.update_affirmation_preferences_updated_at() SET search_path = 'public';
ALTER FUNCTION public.update_updated_at_column() SET search_path = 'public';
ALTER FUNCTION public.calculate_user_risk_score(uuid) SET search_path = 'public';
ALTER FUNCTION public.record_security_event(text, uuid, text, jsonb) SET search_path = 'public';
ALTER FUNCTION public.calculate_verification_score(uuid) SET search_path = 'public';
ALTER FUNCTION public.get_user_social_token_status() SET search_path = 'public';
ALTER FUNCTION public.get_pending_concierge_charges(date, date) SET search_path = 'public';
ALTER FUNCTION public.get_daily_charges_summary(date) SET search_path = 'public';
ALTER FUNCTION public.handle_new_user() SET search_path = 'public';
ALTER FUNCTION public.calculate_profile_completion_score(uuid) SET search_path = 'public';
ALTER FUNCTION public.log_security_event(text, jsonb, jsonb) SET search_path = 'public';
ALTER FUNCTION public.get_daily_match_allocation(uuid) SET search_path = 'public';
ALTER FUNCTION public.consume_match_allocation(uuid, text) SET search_path = 'public';
ALTER FUNCTION public.schedule_daily_matching() SET search_path = 'public';
ALTER FUNCTION public.cleanup_expired_data() SET search_path = 'public';
ALTER FUNCTION public.check_instant_matches() SET search_path = 'public';

-- Create production-ready email service table for tracking
CREATE TABLE IF NOT EXISTS public.email_delivery_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  email_type TEXT NOT NULL,
  recipient_email TEXT NOT NULL,
  template_used TEXT,
  delivery_status TEXT NOT NULL DEFAULT 'pending',
  provider_message_id TEXT,
  error_message TEXT,
  sent_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  delivered_at TIMESTAMP WITH TIME ZONE,
  opened_at TIMESTAMP WITH TIME ZONE,
  clicked_at TIMESTAMP WITH TIME ZONE,
  bounced_at TIMESTAMP WITH TIME ZONE,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.email_delivery_logs ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own email logs" 
ON public.email_delivery_logs 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage email logs" 
ON public.email_delivery_logs 
FOR ALL 
USING (auth.role() = 'service_role');

-- Create production monitoring table
CREATE TABLE IF NOT EXISTS public.system_health_checks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  check_type TEXT NOT NULL,
  status TEXT NOT NULL,
  response_time_ms INTEGER,
  error_details JSONB,
  checked_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  metadata JSONB DEFAULT '{}'
);

-- Enable RLS
ALTER TABLE public.system_health_checks ENABLE ROW LEVEL SECURITY;

-- Service role only access
CREATE POLICY "Service role can manage health checks" 
ON public.system_health_checks 
FOR ALL 
USING (auth.role() = 'service_role');

-- Create content moderation table for launch
CREATE TABLE IF NOT EXISTS public.content_moderation_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  content_type TEXT NOT NULL, -- 'profile', 'message', 'photo'
  content_id UUID NOT NULL,
  user_id UUID NOT NULL,
  content_text TEXT,
  content_url TEXT,
  moderation_status TEXT NOT NULL DEFAULT 'pending',
  ai_confidence_score DECIMAL(5,4),
  human_reviewer_id UUID,
  violation_types TEXT[],
  action_taken TEXT,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.content_moderation_queue ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Service role can manage content moderation" 
ON public.content_moderation_queue 
FOR ALL 
USING (auth.role() = 'service_role');

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_email_logs_user_id ON public.email_delivery_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_email_logs_status ON public.email_delivery_logs(delivery_status);
CREATE INDEX IF NOT EXISTS idx_health_checks_type ON public.system_health_checks(check_type);
CREATE INDEX IF NOT EXISTS idx_content_moderation_status ON public.content_moderation_queue(moderation_status);
CREATE INDEX IF NOT EXISTS idx_content_moderation_user ON public.content_moderation_queue(user_id);