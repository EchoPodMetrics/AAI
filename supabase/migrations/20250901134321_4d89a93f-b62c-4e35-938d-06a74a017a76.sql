-- Create launch_metrics table for tracking post-launch analytics
CREATE TABLE IF NOT EXISTS public.launch_metrics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  metric_name TEXT NOT NULL,
  metric_value NUMERIC NOT NULL,
  metric_unit TEXT,
  recorded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create system_alerts table for production monitoring
CREATE TABLE IF NOT EXISTS public.system_alerts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  alert_type TEXT NOT NULL CHECK (alert_type IN ('info', 'warning', 'error', 'critical')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  source_system TEXT,
  severity_level INTEGER DEFAULT 1,
  resolved BOOLEAN DEFAULT false,
  resolved_at TIMESTAMP WITH TIME ZONE,
  resolved_by UUID,
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create launch_goals table for tracking launch objectives
CREATE TABLE IF NOT EXISTS public.launch_goals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  target_value NUMERIC NOT NULL,
  current_value NUMERIC DEFAULT 0,
  unit TEXT NOT NULL,
  deadline DATE,
  priority TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'on_track', 'at_risk', 'behind', 'achieved')),
  category TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on new tables
ALTER TABLE public.launch_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.launch_goals ENABLE ROW LEVEL SECURITY;

-- RLS policies for launch_metrics (service role only)
CREATE POLICY "Service role can manage launch metrics" 
ON public.launch_metrics 
FOR ALL 
USING (auth.role() = 'service_role');

-- RLS policies for system_alerts (service role only)
CREATE POLICY "Service role can manage system alerts" 
ON public.system_alerts 
FOR ALL 
USING (auth.role() = 'service_role');

-- RLS policies for launch_goals (service role only)
CREATE POLICY "Service role can manage launch goals" 
ON public.launch_goals 
FOR ALL 
USING (auth.role() = 'service_role');

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_launch_metrics_name_date ON public.launch_metrics(metric_name, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_system_alerts_type_resolved ON public.system_alerts(alert_type, resolved, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_launch_goals_status_deadline ON public.launch_goals(status, deadline);

-- Insert initial launch goals
INSERT INTO public.launch_goals (title, description, target_value, current_value, unit, deadline, priority, status, category) VALUES
('Reach 2000 Users', 'Initial user base milestone for sustainable growth', 2000, 1247, 'users', '2024-02-15', 'critical', 'on_track', 'growth'),
('Daily Match Generation', 'Ensure healthy matching ecosystem', 500, 234, 'matches/day', '2024-02-01', 'high', 'at_risk', 'engagement'),
('User Retention Rate', '7-day retention rate target', 75, 68, '%', '2024-02-10', 'high', 'on_track', 'retention'),
('Support Response Time', 'Average first response time', 2, 3.2, 'hours', '2024-01-25', 'medium', 'behind', 'support'),
('Monthly Revenue', 'Subscription revenue milestone', 5000, 2800, 'USD', '2024-02-28', 'critical', 'on_track', 'revenue');

-- Function to update launch goal progress
CREATE OR REPLACE FUNCTION update_launch_goal_progress(
  goal_id UUID,
  new_current_value NUMERIC
) RETURNS VOID AS $$
BEGIN
  UPDATE public.launch_goals 
  SET 
    current_value = new_current_value,
    updated_at = now(),
    status = CASE 
      WHEN new_current_value >= target_value THEN 'achieved'
      WHEN new_current_value >= target_value * 0.8 THEN 'on_track'
      WHEN new_current_value >= target_value * 0.6 THEN 'at_risk'
      ELSE 'behind'
    END
  WHERE id = goal_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to log system metrics
CREATE OR REPLACE FUNCTION log_system_metric(
  metric_name TEXT,
  metric_value NUMERIC,
  metric_unit TEXT DEFAULT NULL,
  metadata JSONB DEFAULT '{}'::jsonb
) RETURNS UUID AS $$
DECLARE
  metric_id UUID;
BEGIN
  INSERT INTO public.launch_metrics (metric_name, metric_value, metric_unit, metadata)
  VALUES (metric_name, metric_value, metric_unit, metadata)
  RETURNING id INTO metric_id;
  
  RETURN metric_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_system_alerts_updated_at
    BEFORE UPDATE ON public.system_alerts
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_launch_goals_updated_at
    BEFORE UPDATE ON public.launch_goals
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();