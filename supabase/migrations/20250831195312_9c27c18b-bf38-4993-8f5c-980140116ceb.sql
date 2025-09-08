-- Fix security warning: Set search_path for all functions
-- This ensures functions operate in a secure context

ALTER FUNCTION public.handle_user_interaction_notification() SET search_path TO 'public';
ALTER FUNCTION public.handle_new_message_notification() SET search_path TO 'public';
ALTER FUNCTION public.handle_new_match_notification() SET search_path TO 'public';
ALTER FUNCTION public.send_daily_summary_notifications() SET search_path TO 'public';
ALTER FUNCTION public.send_reengagement_notifications() SET search_path TO 'public';