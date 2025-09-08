-- Advanced Security & Fraud Detection System

-- Security incidents table for tracking threats and breaches
CREATE TABLE public.security_incidents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  incident_type TEXT NOT NULL, -- 'fraud_attempt', 'data_breach', 'suspicious_login', 'fake_profile', 'harassment'
  severity TEXT NOT NULL DEFAULT 'medium', -- 'low', 'medium', 'high', 'critical'
  status TEXT NOT NULL DEFAULT 'open', -- 'open', 'investigating', 'resolved', 'closed'
  user_id UUID,
  target_user_id UUID,
  ip_address INET,
  user_agent TEXT,
  geolocation JSONB DEFAULT '{}',
  incident_data JSONB NOT NULL DEFAULT '{}',
  risk_score INTEGER DEFAULT 0, -- 0-100 risk assessment
  automated_response TEXT,
  investigator_id UUID,
  resolution_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  resolved_at TIMESTAMP WITH TIME ZONE
);

-- User security profiles for fraud detection
CREATE TABLE public.user_security_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  trust_score INTEGER DEFAULT 50, -- 0-100 trust rating
  verification_level TEXT DEFAULT 'unverified', -- 'unverified', 'basic', 'enhanced', 'premium'
  known_ips INET[] DEFAULT '{}',
  known_devices JSONB DEFAULT '[]',
  suspicious_activity_count INTEGER DEFAULT 0,
  last_risk_assessment TIMESTAMP WITH TIME ZONE DEFAULT now(),
  account_flags TEXT[] DEFAULT '{}', -- Array of flags like 'multiple_accounts', 'fake_photos', etc.
  behavior_patterns JSONB DEFAULT '{}',
  verification_documents JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Device fingerprinting for security tracking
CREATE TABLE public.device_fingerprints (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  fingerprint_hash TEXT NOT NULL,
  device_info JSONB NOT NULL DEFAULT '{}',
  browser_info JSONB NOT NULL DEFAULT '{}',
  screen_resolution TEXT,
  timezone TEXT,
  language TEXT,
  ip_address INET,
  geolocation JSONB DEFAULT '{}',
  first_seen TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  last_seen TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  is_suspicious BOOLEAN DEFAULT false,
  risk_factors TEXT[] DEFAULT '{}'
);

-- Fraud detection rules and patterns
CREATE TABLE public.fraud_detection_rules (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  rule_name TEXT NOT NULL UNIQUE,
  rule_type TEXT NOT NULL, -- 'behavior', 'content', 'network', 'device'
  description TEXT,
  detection_logic JSONB NOT NULL,
  risk_weight INTEGER DEFAULT 10, -- How much this rule contributes to risk score
  is_active BOOLEAN DEFAULT true,
  trigger_threshold INTEGER DEFAULT 1,
  action_type TEXT DEFAULT 'flag', -- 'flag', 'suspend', 'require_verification', 'block'
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- IP reputation and geolocation tracking
CREATE TABLE public.ip_reputation (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  ip_address INET NOT NULL UNIQUE,
  reputation_score INTEGER DEFAULT 50, -- 0-100, lower is worse
  country_code TEXT,
  region TEXT,
  city TEXT,
  is_vpn BOOLEAN DEFAULT false,
  is_proxy BOOLEAN DEFAULT false,
  is_tor BOOLEAN DEFAULT false,
  is_datacenter BOOLEAN DEFAULT false,
  threat_types TEXT[] DEFAULT '{}', -- 'malware', 'phishing', 'spam', etc.
  last_threat_detected TIMESTAMP WITH TIME ZONE,
  total_users INTEGER DEFAULT 0,
  flagged_users INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Security audit trail for compliance
CREATE TABLE public.security_audit_trail (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  action_type TEXT NOT NULL, -- 'login', 'logout', 'profile_update', 'photo_upload', 'message_sent'
  resource_type TEXT, -- 'profile', 'message', 'photo', 'match'
  resource_id UUID,
  ip_address INET,
  user_agent TEXT,
  geolocation JSONB DEFAULT '{}',
  device_fingerprint TEXT,
  action_details JSONB DEFAULT '{}',
  risk_assessment JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all security tables
ALTER TABLE public.security_incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_security_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.device_fingerprints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fraud_detection_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ip_reputation ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.security_audit_trail ENABLE ROW LEVEL SECURITY;

-- RLS Policies for security incidents
CREATE POLICY "Service role can manage security incidents"
ON public.security_incidents
FOR ALL
USING (auth.role() = 'service_role');

CREATE POLICY "Users can view their own security incidents"
ON public.security_incidents
FOR SELECT
USING (auth.uid() = user_id);

-- RLS Policies for user security profiles
CREATE POLICY "Service role can manage security profiles"
ON public.user_security_profiles
FOR ALL
USING (auth.role() = 'service_role');

CREATE POLICY "Users can view their own security profile"
ON public.user_security_profiles
FOR SELECT
USING (auth.uid() = user_id);

-- RLS Policies for device fingerprints
CREATE POLICY "Service role can manage device fingerprints"
ON public.device_fingerprints
FOR ALL
USING (auth.role() = 'service_role');

CREATE POLICY "Users can view their own device fingerprints"
ON public.device_fingerprints
FOR SELECT
USING (auth.uid() = user_id);

-- RLS Policies for fraud detection rules
CREATE POLICY "Service role can manage fraud rules"
ON public.fraud_detection_rules
FOR ALL
USING (auth.role() = 'service_role');

-- RLS Policies for IP reputation
CREATE POLICY "Service role can manage IP reputation"
ON public.ip_reputation
FOR ALL
USING (auth.role() = 'service_role');

-- RLS Policies for security audit trail
CREATE POLICY "Service role can manage audit trail"
ON public.security_audit_trail
FOR ALL
USING (auth.role() = 'service_role');

CREATE POLICY "Users can view their own audit trail"
ON public.security_audit_trail
FOR SELECT
USING (auth.uid() = user_id);

-- Indexes for performance
CREATE INDEX idx_security_incidents_user_id ON public.security_incidents(user_id);
CREATE INDEX idx_security_incidents_type_severity ON public.security_incidents(incident_type, severity);
CREATE INDEX idx_security_incidents_created_at ON public.security_incidents(created_at);

CREATE INDEX idx_user_security_profiles_user_id ON public.user_security_profiles(user_id);
CREATE INDEX idx_user_security_profiles_trust_score ON public.user_security_profiles(trust_score);

CREATE INDEX idx_device_fingerprints_user_id ON public.device_fingerprints(user_id);
CREATE INDEX idx_device_fingerprints_hash ON public.device_fingerprints(fingerprint_hash);
CREATE INDEX idx_device_fingerprints_ip ON public.device_fingerprints(ip_address);

CREATE INDEX idx_ip_reputation_ip ON public.ip_reputation(ip_address);
CREATE INDEX idx_ip_reputation_score ON public.ip_reputation(reputation_score);

CREATE INDEX idx_security_audit_user_id ON public.security_audit_trail(user_id);
CREATE INDEX idx_security_audit_action ON public.security_audit_trail(action_type);
CREATE INDEX idx_security_audit_created_at ON public.security_audit_trail(created_at);

-- Triggers for automatic timestamp updates
CREATE TRIGGER update_security_incidents_updated_at
  BEFORE UPDATE ON public.security_incidents
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_security_profiles_updated_at
  BEFORE UPDATE ON public.user_security_profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_device_fingerprints_updated_at
  BEFORE UPDATE ON public.device_fingerprints
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_fraud_detection_rules_updated_at
  BEFORE UPDATE ON public.fraud_detection_rules
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_ip_reputation_updated_at
  BEFORE UPDATE ON public.ip_reputation
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Function to calculate user risk score
CREATE OR REPLACE FUNCTION public.calculate_user_risk_score(target_user_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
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

-- Function to record security events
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

-- Insert default fraud detection rules
INSERT INTO public.fraud_detection_rules (rule_name, rule_type, description, detection_logic, risk_weight, action_type) VALUES
('Multiple Account Creation', 'behavior', 'Detects users creating multiple accounts from same device/IP', '{"max_accounts_per_ip": 3, "timeframe_hours": 24}', 25, 'flag'),
('Rapid Profile Changes', 'behavior', 'Detects users making many profile changes quickly', '{"max_changes_per_hour": 5, "fields": ["photos", "bio", "location"]}', 15, 'flag'),
('Suspicious Login Pattern', 'network', 'Detects logins from unusual locations/devices', '{"location_variance_km": 1000, "new_device_threshold": 3}', 20, 'require_verification'),
('Content Spam Detection', 'content', 'Detects spammy or inappropriate content in profiles', '{"keywords": ["spam", "scam", "money"], "repeated_phrases": true}', 30, 'suspend'),
('Bot-like Behavior', 'behavior', 'Detects automated or bot-like interaction patterns', '{"messages_per_minute": 10, "identical_messages": true}', 35, 'suspend');

-- Insert sample IP reputation data for common threat sources
INSERT INTO public.ip_reputation (ip_address, reputation_score, country_code, is_vpn, is_proxy, threat_types) VALUES
('0.0.0.0', 0, 'XX', true, true, ARRAY['malware', 'spam']),
('127.0.0.1', 100, 'US', false, false, ARRAY[]::TEXT[]);

COMMENT ON TABLE public.security_incidents IS 'Tracks security incidents, threats, and fraud attempts';
COMMENT ON TABLE public.user_security_profiles IS 'Stores security profiles and trust scores for users';
COMMENT ON TABLE public.device_fingerprints IS 'Tracks device fingerprints for fraud detection';
COMMENT ON TABLE public.fraud_detection_rules IS 'Configurable rules for fraud and threat detection';
COMMENT ON TABLE public.ip_reputation IS 'IP address reputation and geolocation data';
COMMENT ON TABLE public.security_audit_trail IS 'Comprehensive audit trail for all user actions';