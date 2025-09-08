-- Create comprehensive legal compliance and data protection system
CREATE TABLE public.legal_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_type TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  version TEXT NOT NULL,
  effective_date TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  is_active BOOLEAN NOT NULL DEFAULT true,
  
  CONSTRAINT valid_document_type CHECK (document_type IN ('privacy_policy', 'terms_of_service', 'cookie_policy', 'data_processing_agreement', 'gdpr_notice'))
);

CREATE TABLE public.user_consents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  consent_type TEXT NOT NULL,
  consent_given BOOLEAN NOT NULL,
  consent_date TIMESTAMPTZ NOT NULL DEFAULT now(),
  ip_address INET,
  user_agent TEXT,
  legal_basis TEXT,
  purpose TEXT,
  data_categories TEXT[],
  retention_period TEXT,
  withdrawn_at TIMESTAMPTZ,
  document_version TEXT,
  
  CONSTRAINT valid_consent_type CHECK (consent_type IN ('essential', 'analytics', 'marketing', 'functional', 'data_processing', 'cookies', 'newsletter'))
);

CREATE TABLE public.data_retention_policies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  data_category TEXT NOT NULL UNIQUE,
  retention_period INTERVAL NOT NULL,
  description TEXT,
  legal_basis TEXT,
  deletion_criteria TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.data_deletion_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  request_type TEXT NOT NULL DEFAULT 'full_deletion',
  status TEXT NOT NULL DEFAULT 'pending',
  requested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  processed_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  deletion_confirmation_token TEXT UNIQUE,
  notes TEXT,
  processed_by UUID REFERENCES auth.users(id),
  
  CONSTRAINT valid_request_type CHECK (request_type IN ('full_deletion', 'partial_deletion', 'anonymization', 'data_export')),
  CONSTRAINT valid_status CHECK (status IN ('pending', 'processing', 'completed', 'cancelled', 'failed'))
);

CREATE TABLE public.data_exports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  export_type TEXT NOT NULL DEFAULT 'full_export',
  status TEXT NOT NULL DEFAULT 'pending',
  requested_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  generated_at TIMESTAMPTZ,
  download_url TEXT,
  expires_at TIMESTAMPTZ,
  file_size_bytes BIGINT,
  
  CONSTRAINT valid_export_type CHECK (export_type IN ('full_export', 'profile_only', 'messages_only', 'analytics_only')),
  CONSTRAINT valid_export_status CHECK (status IN ('pending', 'generating', 'ready', 'downloaded', 'expired', 'failed'))
);

CREATE TABLE public.privacy_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  analytics_consent BOOLEAN NOT NULL DEFAULT false,
  marketing_consent BOOLEAN NOT NULL DEFAULT false,
  functional_cookies BOOLEAN NOT NULL DEFAULT true,
  profile_visibility TEXT NOT NULL DEFAULT 'registered_users',
  data_sharing_consent BOOLEAN NOT NULL DEFAULT false,
  newsletter_consent BOOLEAN NOT NULL DEFAULT false,
  location_sharing BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  CONSTRAINT valid_profile_visibility CHECK (profile_visibility IN ('public', 'registered_users', 'matches_only', 'private'))
);

CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action_type TEXT NOT NULL,
  table_name TEXT,
  record_id UUID,
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  user_agent TEXT,
  performed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  CONSTRAINT valid_action_type CHECK (action_type IN ('create', 'update', 'delete', 'login', 'logout', 'consent_change', 'privacy_update', 'data_export', 'data_deletion'))
);

-- Enable RLS on all tables
ALTER TABLE public.legal_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_retention_policies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_deletion_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_exports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.privacy_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Anyone can view active legal documents" ON public.legal_documents
  FOR SELECT USING (is_active = true);

CREATE POLICY "Users can manage their own consents" ON public.user_consents
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Anyone can view data retention policies" ON public.data_retention_policies
  FOR SELECT USING (is_active = true);

CREATE POLICY "Users can manage their deletion requests" ON public.data_deletion_requests
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can manage their data exports" ON public.data_exports
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can manage their privacy settings" ON public.privacy_settings
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can view their audit logs" ON public.audit_logs
  FOR SELECT USING (auth.uid() = user_id);

-- Service role policies for system operations
CREATE POLICY "Service role can manage legal documents" ON public.legal_documents
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role can manage audit logs" ON public.audit_logs
  FOR ALL USING (auth.role() = 'service_role');

-- Create indexes for performance
CREATE INDEX idx_user_consents_user_type ON public.user_consents(user_id, consent_type);
CREATE INDEX idx_user_consents_date ON public.user_consents(consent_date);
CREATE INDEX idx_deletion_requests_status ON public.data_deletion_requests(status);
CREATE INDEX idx_data_exports_status ON public.data_exports(status);
CREATE INDEX idx_audit_logs_user_date ON public.audit_logs(user_id, performed_at);
CREATE INDEX idx_audit_logs_action ON public.audit_logs(action_type);
CREATE INDEX idx_legal_documents_type_active ON public.legal_documents(document_type, is_active);

-- Create updated_at triggers
CREATE TRIGGER update_data_retention_policies_updated_at
  BEFORE UPDATE ON public.data_retention_policies
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_privacy_settings_updated_at
  BEFORE UPDATE ON public.privacy_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default data retention policies
INSERT INTO public.data_retention_policies (data_category, retention_period, description, legal_basis) VALUES
('user_profiles', '7 years', 'User profile data including personal information', 'Legitimate interest for service provision'),
('messages', '2 years', 'User messages and conversations', 'Contract performance'),
('analytics_events', '2 years', 'User interaction and behavior data', 'Legitimate interest for service improvement'),
('error_logs', '1 year', 'Application error and diagnostic data', 'Legitimate interest for service reliability'),
('audit_logs', '7 years', 'Security and compliance audit trails', 'Legal obligation'),
('marketing_data', '3 years', 'Marketing preferences and campaign data', 'Consent'),
('session_data', '30 days', 'User session and authentication data', 'Necessary for service provision');

-- Insert default legal documents
INSERT INTO public.legal_documents (document_type, title, content, version, effective_date) VALUES
('privacy_policy', 'Privacy Policy', 'This Privacy Policy describes how AmorifyAI collects, uses, and protects your personal information...', '1.0', now()),
('terms_of_service', 'Terms of Service', 'These Terms of Service govern your use of AmorifyAI platform...', '1.0', now()),
('cookie_policy', 'Cookie Policy', 'This Cookie Policy explains how we use cookies and similar technologies...', '1.0', now()),
('gdpr_notice', 'GDPR Privacy Notice', 'Under the General Data Protection Regulation (GDPR), you have specific rights regarding your personal data...', '1.0', now());