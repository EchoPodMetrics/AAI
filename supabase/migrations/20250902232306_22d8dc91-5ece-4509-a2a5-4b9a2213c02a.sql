-- Fix all functions to have proper search_path security settings

-- Fix get_or_create_conversation function
CREATE OR REPLACE FUNCTION public.get_or_create_conversation(user1_id uuid, user2_id uuid)
 RETURNS uuid
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $function$
DECLARE
  conv_id UUID;
BEGIN
  -- Try to find existing conversation
  SELECT id INTO conv_id
  FROM public.conversations
  WHERE (participant_1_id = user1_id AND participant_2_id = user2_id)
     OR (participant_1_id = user2_id AND participant_2_id = user1_id)
  LIMIT 1;

  -- If no conversation found, create one
  IF conv_id IS NULL THEN
    INSERT INTO public.conversations (participant_1_id, participant_2_id)
    VALUES (LEAST(user1_id, user2_id), GREATEST(user1_id, user2_id))
    RETURNING id INTO conv_id;
  END IF;

  RETURN conv_id;
END;
$function$;

-- Fix get_pending_concierge_charges function
CREATE OR REPLACE FUNCTION public.get_pending_concierge_charges(user_uuid uuid)
 RETURNS TABLE(id uuid, amount integer, description text, created_at timestamp with time zone)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $function$
BEGIN
  RETURN QUERY SELECT gen_random_uuid(), 0, 'No pending charges', now() WHERE false;
END; 
$function$;

-- Fix get_user_social_token_status function
CREATE OR REPLACE FUNCTION public.get_user_social_token_status(user_uuid uuid)
 RETURNS TABLE(platform text, status text, has_access_token boolean)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $function$
BEGIN
  RETURN QUERY
  SELECT usc.platform, usc.status, (usc.connection_data IS NOT NULL) AS has_access_token
  FROM public.user_social_connections usc
  WHERE usc.user_id = user_uuid;
END; 
$function$;

-- Fix update_conversation_timestamp function
CREATE OR REPLACE FUNCTION public.update_conversation_timestamp()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $function$
BEGIN
  UPDATE public.conversations 
  SET last_message_at = NEW.created_at,
      updated_at = NEW.created_at
  WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$function$;

-- Fix update_match_timestamp function
CREATE OR REPLACE FUNCTION public.update_match_timestamp()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = 'public'
AS $function$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$function$;