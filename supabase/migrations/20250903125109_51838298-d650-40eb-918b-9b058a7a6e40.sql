-- Create biometric credentials table
CREATE TABLE public.user_biometric_credentials (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  credential_id TEXT NOT NULL,
  credential_type TEXT NOT NULL, -- 'fingerprint', 'face', 'iris'
  public_key_data INTEGER[],
  authenticator_data INTEGER[],
  face_encoding INTEGER[],
  face_analysis TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  enrolled_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  last_used TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user devices table for device fingerprinting
CREATE TABLE public.user_devices (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  device_fingerprint TEXT NOT NULL,
  device_name TEXT,
  browser_info TEXT,
  os_info TEXT,
  screen_resolution TEXT,
  timezone_offset INTEGER,
  is_trusted BOOLEAN NOT NULL DEFAULT false,
  first_seen TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  last_seen TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user locations table for geolocation tracking
CREATE TABLE public.user_locations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  ip_address TEXT NOT NULL,
  latitude FLOAT,
  longitude FLOAT,
  country TEXT,
  region TEXT,
  city TEXT,
  is_proxy BOOLEAN DEFAULT false,
  is_tor BOOLEAN DEFAULT false,
  first_seen TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  last_seen TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create fraud detection logs table
CREATE TABLE public.fraud_detection_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  event_type TEXT NOT NULL,
  device_risk INTEGER NOT NULL DEFAULT 0,
  behavior_risk INTEGER NOT NULL DEFAULT 0,
  location_risk INTEGER NOT NULL DEFAULT 0,
  ai_risk INTEGER NOT NULL DEFAULT 0,
  overall_risk INTEGER NOT NULL DEFAULT 0,
  risk_factors JSONB NOT NULL DEFAULT '[]'::jsonb,
  recommended_action TEXT NOT NULL DEFAULT 'allow',
  analysis_data JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create biometric verification logs table
CREATE TABLE public.biometric_verification_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  verification_type TEXT NOT NULL, -- 'fingerprint', 'face', 'iris'
  success BOOLEAN NOT NULL,
  confidence_score FLOAT,
  verification_method TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.user_biometric_credentials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fraud_detection_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.biometric_verification_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for user_biometric_credentials
CREATE POLICY "Users can manage their own biometric credentials"
ON public.user_biometric_credentials 
FOR ALL 
USING (user_id = auth.uid());

CREATE POLICY "Service role can manage all biometric credentials"
ON public.user_biometric_credentials 
FOR ALL 
USING (true);

-- RLS Policies for user_devices
CREATE POLICY "Users can view their own devices"
ON public.user_devices 
FOR SELECT 
USING (user_id = auth.uid());

CREATE POLICY "Service role can manage all devices"
ON public.user_devices 
FOR ALL 
USING (true);

-- RLS Policies for user_locations
CREATE POLICY "Users can view their own locations"
ON public.user_locations 
FOR SELECT 
USING (user_id = auth.uid());

CREATE POLICY "Service role can manage all locations"
ON public.user_locations 
FOR ALL 
USING (true);

-- RLS Policies for fraud_detection_logs
CREATE POLICY "Users can view their own fraud logs"
ON public.fraud_detection_logs 
FOR SELECT 
USING (user_id = auth.uid());

CREATE POLICY "Service role can manage all fraud logs"
ON public.fraud_detection_logs 
FOR ALL 
USING (true);

-- RLS Policies for biometric_verification_logs
CREATE POLICY "Users can view their own verification logs"
ON public.biometric_verification_logs 
FOR SELECT 
USING (user_id = auth.uid());

CREATE POLICY "Service role can manage all verification logs"
ON public.biometric_verification_logs 
FOR ALL 
USING (true);

-- Create triggers for updated_at
CREATE TRIGGER update_user_biometric_credentials_updated_at
BEFORE UPDATE ON public.user_biometric_credentials
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_devices_updated_at
BEFORE UPDATE ON public.user_devices
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_locations_updated_at
BEFORE UPDATE ON public.user_locations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create indexes for performance
CREATE INDEX idx_biometric_credentials_user_type ON public.user_biometric_credentials(user_id, credential_type);
CREATE INDEX idx_devices_user_fingerprint ON public.user_devices(user_id, device_fingerprint);
CREATE INDEX idx_locations_user_ip ON public.user_locations(user_id, ip_address);
CREATE INDEX idx_fraud_logs_user_time ON public.fraud_detection_logs(user_id, created_at);
CREATE INDEX idx_verification_logs_user_time ON public.biometric_verification_logs(user_id, created_at);