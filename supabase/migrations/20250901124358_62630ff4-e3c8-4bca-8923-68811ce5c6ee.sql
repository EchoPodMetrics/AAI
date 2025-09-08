-- Security Hardening: Fix search path issues (corrected)

-- Fix search path for existing functions that lack proper security
-- This addresses the Function Search Path Mutable warning

CREATE OR REPLACE FUNCTION public.calculate_user_risk_score(target_user_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
DECLARE
  risk_score INTEGER := 0;
  incident_count INTEGER;
  device_count INTEGER;
  ip_count INTEGER;
  profile_age INTEGER;
BEGIN
  -- Base risk from security incidents
  SELECT COUNT(*) INTO incident_count
  FROM security_incidents
  WHERE user_id = target_user_id 
    AND status != 'resolved'
    AND created_at > (now() - interval '30 days');
  
  risk_score := risk_score + (incident_count * 15);
  
  -- Risk from multiple devices
  SELECT COUNT(DISTINCT fingerprint_hash) INTO device_count
  FROM device_fingerprints
  WHERE user_id = target_user_id;
  
  IF device_count > 5 THEN
    risk_score := risk_score + 10;
  END IF;
  
  -- Risk from multiple IPs
  SELECT COUNT(DISTINCT ip_address) INTO ip_count
  FROM security_audit_trail
  WHERE user_id = target_user_id
    AND created_at > (now() - interval '7 days');
  
  IF ip_count > 3 THEN
    risk_score := risk_score + 5;
  END IF;
  
  -- Risk from new profiles (less than 7 days old)
  SELECT EXTRACT(DAYS FROM (now() - created_at))::INTEGER INTO profile_age
  FROM profiles
  WHERE user_id = target_user_id;
  
  IF profile_age < 7 THEN
    risk_score := risk_score + 20;
  END IF;
  
  -- Cap at 100
  RETURN LEAST(risk_score, 100);
END;
$$;

CREATE OR REPLACE FUNCTION public.record_security_event(
  p_incident_type TEXT,
  p_user_id UUID DEFAULT NULL,
  p_severity TEXT DEFAULT 'medium',
  p_incident_data JSONB DEFAULT '{}'
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  incident_id UUID;
  calculated_risk INTEGER;
BEGIN
  -- Calculate risk score for the user
  IF p_user_id IS NOT NULL THEN
    calculated_risk := public.calculate_user_risk_score(p_user_id);
  ELSE
    calculated_risk := 0;
  END IF;
  
  -- Insert the security incident
  INSERT INTO security_incidents (
    incident_type,
    user_id,
    severity,
    incident_data,
    risk_score,
    ip_address,
    user_agent
  ) VALUES (
    p_incident_type,
    p_user_id,
    p_severity,
    p_incident_data,
    calculated_risk,
    COALESCE((current_setting('request.headers', true)::json->>'x-forwarded-for')::inet, '0.0.0.0'::inet),
    current_setting('request.headers', true)::json->>'user-agent'
  ) RETURNING id INTO incident_id;
  
  -- Update user security profile if user is involved
  IF p_user_id IS NOT NULL THEN
    INSERT INTO user_security_profiles (user_id, trust_score)
    VALUES (p_user_id, GREATEST(50 - calculated_risk, 0))
    ON CONFLICT (user_id) 
    DO UPDATE SET
      trust_score = GREATEST(user_security_profiles.trust_score - 5, 0),
      suspicious_activity_count = user_security_profiles.suspicious_activity_count + 1,
      last_risk_assessment = now(),
      updated_at = now();
  END IF;
  
  RETURN incident_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.update_user_presence(
  p_user_id UUID,
  p_status TEXT DEFAULT 'online',
  p_activity TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO user_presence (user_id, status, current_activity)
  VALUES (p_user_id, p_status, p_activity)
  ON CONFLICT (user_id) 
  DO UPDATE SET
    status = EXCLUDED.status,
    current_activity = EXCLUDED.current_activity,
    last_seen = now(),
    updated_at = now();
END;
$$;

CREATE OR REPLACE FUNCTION public.cleanup_old_webrtc_signals()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Delete processed signals older than 1 hour
  DELETE FROM webrtc_signals 
  WHERE processed = true 
    AND created_at < (now() - interval '1 hour');
    
  -- Delete unprocessed signals older than 5 minutes (likely connection failed)
  DELETE FROM webrtc_signals 
  WHERE processed = false 
    AND created_at < (now() - interval '5 minutes');
END;
$$;

CREATE OR REPLACE FUNCTION public.get_conversation_presence(conversation_uuid UUID)
RETURNS TABLE(user_id UUID, status TEXT, last_seen TIMESTAMP WITH TIME ZONE, current_activity TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    up.user_id,
    up.status,
    up.last_seen,
    up.current_activity
  FROM user_presence up
  WHERE up.user_id IN (
    SELECT c.participant_1 FROM conversations c WHERE c.id = conversation_uuid
    UNION
    SELECT c.participant_2 FROM conversations c WHERE c.id = conversation_uuid
  );
END;
$$;

-- Fix verification score function with proper search path
CREATE OR REPLACE FUNCTION public.calculate_verification_score(user_id_param uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
DECLARE
  score INTEGER := 0;
  verification_count INTEGER;
BEGIN
  -- Count approved verifications
  SELECT COUNT(*) INTO verification_count
  FROM user_verifications uv
  WHERE uv.user_id = user_id_param 
    AND uv.status = 'approved';
  
  -- Base score: 1 point per verification + 1 bonus if any verifications exist
  score := verification_count;
  IF verification_count > 0 THEN
    score := score + 1;
  END IF;
  
  -- Cap at 5
  RETURN LEAST(score, 5);
END;
$$;

-- Security hardening complete
COMMENT ON FUNCTION public.calculate_user_risk_score IS 'Calculates security risk score for a user with proper search path';
COMMENT ON FUNCTION public.record_security_event IS 'Records security events with hardened search path';
COMMENT ON FUNCTION public.update_user_presence IS 'Updates user presence with secure search path';
COMMENT ON FUNCTION public.cleanup_old_webrtc_signals IS 'Cleans up old WebRTC signals with secure configuration';
COMMENT ON FUNCTION public.get_conversation_presence IS 'Gets conversation presence with stable search path';
COMMENT ON FUNCTION public.calculate_verification_score IS 'Calculates verification score with secure search path';