-- Create comprehensive analytics and monitoring system
CREATE TABLE public.analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  session_id TEXT NOT NULL,
  event_name TEXT NOT NULL,
  event_data JSONB DEFAULT '{}',
  page_path TEXT,
  user_agent TEXT,
  ip_address INET,
  country_code TEXT,
  device_type TEXT,
  browser_name TEXT,
  referrer TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.error_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  session_id TEXT,
  error_type TEXT NOT NULL,
  error_message TEXT NOT NULL,
  error_stack TEXT,
  page_path TEXT,
  user_agent TEXT,
  component_name TEXT,
  function_name TEXT,
  line_number INTEGER,
  severity TEXT NOT NULL DEFAULT 'error',
  is_resolved BOOLEAN DEFAULT false,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  CONSTRAINT valid_severity CHECK (severity IN ('critical', 'error', 'warning', 'info'))
);

CREATE TABLE public.performance_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  session_id TEXT NOT NULL,
  page_path TEXT NOT NULL,
  page_load_time NUMERIC,
  time_to_first_byte NUMERIC,
  first_contentful_paint NUMERIC,
  largest_contentful_paint NUMERIC,
  cumulative_layout_shift NUMERIC,
  first_input_delay NUMERIC,
  device_type TEXT,
  connection_type TEXT,
  browser_name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE public.user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  session_id TEXT NOT NULL UNIQUE,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at TIMESTAMPTZ,
  duration_seconds INTEGER,
  page_views INTEGER DEFAULT 0,
  events_count INTEGER DEFAULT 0,
  device_type TEXT,
  browser_name TEXT,
  country_code TEXT,
  referrer TEXT,
  utm_source TEXT,
  utm_medium TEXT,
  utm_campaign TEXT,
  is_active BOOLEAN DEFAULT true
);

CREATE TABLE public.feature_usage (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  feature_name TEXT NOT NULL,
  usage_count INTEGER DEFAULT 1,
  first_used_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_used_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  total_time_spent INTERVAL DEFAULT '0 seconds',
  success_rate NUMERIC DEFAULT 100.0,
  
  UNIQUE(user_id, feature_name)
);

CREATE TABLE public.conversion_funnels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  funnel_name TEXT NOT NULL,
  step_name TEXT NOT NULL,
  step_order INTEGER NOT NULL,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  metadata JSONB DEFAULT '{}'
);

-- Enable RLS on all analytics tables
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.error_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.performance_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feature_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversion_funnels ENABLE ROW LEVEL SECURITY;

-- RLS Policies (service role has full access for analytics)
CREATE POLICY "Service role can manage analytics" ON public.analytics_events
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role can manage errors" ON public.error_logs
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role can manage performance" ON public.performance_metrics
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role can manage sessions" ON public.user_sessions
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role can manage feature usage" ON public.feature_usage
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role can manage funnels" ON public.conversion_funnels
  FOR ALL USING (auth.role() = 'service_role');

-- Create indexes for performance
CREATE INDEX idx_analytics_events_user_created ON public.analytics_events(user_id, created_at);
CREATE INDEX idx_analytics_events_name_created ON public.analytics_events(event_name, created_at);
CREATE INDEX idx_analytics_events_session ON public.analytics_events(session_id);

CREATE INDEX idx_error_logs_created ON public.error_logs(created_at);
CREATE INDEX idx_error_logs_severity ON public.error_logs(severity);
CREATE INDEX idx_error_logs_resolved ON public.error_logs(is_resolved);

CREATE INDEX idx_performance_page_created ON public.performance_metrics(page_path, created_at);
CREATE INDEX idx_performance_session ON public.performance_metrics(session_id);

CREATE INDEX idx_sessions_user_started ON public.user_sessions(user_id, started_at);
CREATE INDEX idx_sessions_active ON public.user_sessions(is_active);

CREATE INDEX idx_feature_usage_user ON public.feature_usage(user_id);
CREATE INDEX idx_feature_usage_feature ON public.feature_usage(feature_name);

CREATE INDEX idx_funnels_name_step ON public.conversion_funnels(funnel_name, step_order);
CREATE INDEX idx_funnels_user_created ON public.conversion_funnels(user_id, completed_at);

-- Create function to update feature usage
CREATE OR REPLACE FUNCTION public.track_feature_usage(
  p_user_id UUID,
  p_feature_name TEXT,
  p_time_spent INTERVAL DEFAULT '0 seconds',
  p_success BOOLEAN DEFAULT true
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.feature_usage (
    user_id, feature_name, usage_count, total_time_spent, success_rate
  ) VALUES (
    p_user_id, p_feature_name, 1, p_time_spent, 
    CASE WHEN p_success THEN 100.0 ELSE 0.0 END
  )
  ON CONFLICT (user_id, feature_name) 
  DO UPDATE SET
    usage_count = feature_usage.usage_count + 1,
    last_used_at = now(),
    total_time_spent = feature_usage.total_time_spent + p_time_spent,
    success_rate = (
      (feature_usage.success_rate * feature_usage.usage_count + 
       CASE WHEN p_success THEN 100.0 ELSE 0.0 END) / 
      (feature_usage.usage_count + 1)
    );
END;
$$;

-- Create function to end user session
CREATE OR REPLACE FUNCTION public.end_user_session(p_session_id TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.user_sessions 
  SET 
    ended_at = now(),
    duration_seconds = EXTRACT(EPOCH FROM (now() - started_at))::INTEGER,
    is_active = false
  WHERE session_id = p_session_id AND is_active = true;
END;
$$;