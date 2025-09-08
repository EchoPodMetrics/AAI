-- Fix function search paths for security compliance
CREATE OR REPLACE FUNCTION public.update_affirmation_preferences_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Move extensions out of public schema to improve security
-- First create the extensions schema if it doesn't exist
CREATE SCHEMA IF NOT EXISTS extensions;

-- Move commonly used extensions to extensions schema
-- Note: This requires superuser privileges, so may need to be done manually in production

-- Create global payment configurations table
CREATE TABLE public.payment_configurations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_code TEXT NOT NULL,
  currency_code TEXT NOT NULL,
  tax_rate NUMERIC(5,4) NOT NULL DEFAULT 0,
  supported_methods JSONB NOT NULL DEFAULT '[]'::jsonb,
  stripe_account_id TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.payment_configurations ENABLE ROW LEVEL SECURITY;

-- Create policy for public read access to active payment configs
CREATE POLICY "Anyone can view active payment configurations" ON public.payment_configurations
FOR SELECT
USING (is_active = true);

-- Create policy for service role management
CREATE POLICY "Service role can manage payment configurations" ON public.payment_configurations
FOR ALL
USING (auth.role() = 'service_role');

-- Create global content moderation rules table
CREATE TABLE public.content_moderation_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rule_name TEXT NOT NULL,
  rule_type TEXT NOT NULL, -- 'text', 'image', 'video', 'profile'
  severity_level TEXT NOT NULL DEFAULT 'medium', -- 'low', 'medium', 'high', 'critical'
  detection_patterns JSONB NOT NULL DEFAULT '[]'::jsonb,
  auto_action TEXT NOT NULL DEFAULT 'flag', -- 'allow', 'flag', 'block', 'escalate'
  is_active BOOLEAN NOT NULL DEFAULT true,
  regions TEXT[] DEFAULT '{}', -- Empty array means global rule
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.content_moderation_rules ENABLE ROW LEVEL SECURITY;

-- Create policy for service role management only
CREATE POLICY "Service role can manage content moderation rules" ON public.content_moderation_rules
FOR ALL
USING (auth.role() = 'service_role');

-- Insert default payment configurations
INSERT INTO public.payment_configurations (country_code, currency_code, tax_rate, supported_methods) VALUES
('US', 'USD', 0.0875, '["card", "paypal", "apple_pay", "google_pay"]'::jsonb),
('GB', 'GBP', 0.20, '["card", "paypal", "apple_pay", "google_pay"]'::jsonb),
('DE', 'EUR', 0.19, '["card", "paypal", "apple_pay", "google_pay", "sepa"]'::jsonb),
('FR', 'EUR', 0.20, '["card", "paypal", "apple_pay", "google_pay", "sepa"]'::jsonb),
('AU', 'AUD', 0.10, '["card", "paypal", "apple_pay", "google_pay"]'::jsonb),
('CA', 'CAD', 0.13, '["card", "paypal", "apple_pay", "google_pay"]'::jsonb),
('JP', 'JPY', 0.10, '["card", "apple_pay"]'::jsonb),
('IN', 'INR', 0.18, '["card", "google_pay", "upi"]'::jsonb);

-- Insert default content moderation rules
INSERT INTO public.content_moderation_rules (rule_name, rule_type, severity_level, detection_patterns, auto_action) VALUES
('Explicit Content Detection', 'text', 'high', '["explicit", "sexual", "adult", "nsfw"]'::jsonb, 'block'),
('Harassment Detection', 'text', 'high', '["harassment", "bullying", "threats", "abuse"]'::jsonb, 'flag'),
('Spam Detection', 'text', 'medium', '["spam", "promotion", "commercial", "advertisement"]'::jsonb, 'flag'),
('Hate Speech Detection', 'text', 'critical', '["hate", "discrimination", "racist", "offensive"]'::jsonb, 'escalate'),
('Personal Information Sharing', 'text', 'high', '["phone", "email", "address", "social media"]'::jsonb, 'block'),
('Image Inappropriate Content', 'image', 'high', '["nudity", "explicit", "inappropriate"]'::jsonb, 'block'),
('Fake Profile Detection', 'profile', 'medium', '["stock photo", "celebrity", "fake"]'::jsonb, 'flag');

-- Create trigger for updated_at on payment configurations
CREATE TRIGGER update_payment_configurations_updated_at
BEFORE UPDATE ON public.payment_configurations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Create trigger for updated_at on content moderation rules  
CREATE TRIGGER update_content_moderation_rules_updated_at
BEFORE UPDATE ON public.content_moderation_rules
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();