-- Fix security issue: Update search_path for existing function
ALTER FUNCTION public.get_user_social_token_status(UUID) SET search_path = public;