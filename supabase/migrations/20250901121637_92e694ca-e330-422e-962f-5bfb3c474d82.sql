-- Create load testing and scalability monitoring system
CREATE TABLE public.performance_benchmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  test_name TEXT NOT NULL,
  test_type TEXT NOT NULL,
  endpoint_path TEXT,
  concurrent_users INTEGER,
  requests_per_second NUMERIC,
  average_response_time NUMERIC,
  p95_response_time NUMERIC,
  p99_response_time NUMERIC,
  error_rate NUMERIC,
  throughput_mbps NUMERIC,
  cpu_usage_percent NUMERIC,
  memory_usage_mb NUMERIC,
  database_connections INTEGER,
  test_duration_seconds INTEGER,
  test_environment TEXT NOT NULL DEFAULT 'production',
  test_timestamp TIMESTAMPTZ NOT NULL DEFAULT now(),
  baseline_test BOOLEAN DEFAULT false,
  passed_sla BOOLEAN,
  notes TEXT,
  
  CONSTRAINT valid_test_type CHECK (test_type IN ('load', 'stress', 'spike', 'volume', 'endurance')),
  CONSTRAINT valid_environment CHECK (test_environment IN ('development', 'staging', 'production'))
);

CREATE TABLE public.database_performance_metrics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  metric_timestamp TIMESTAMPTZ NOT NULL DEFAULT now(),
  active_connections INTEGER,
  idle_connections INTEGER,
  total_connections INTEGER,
  queries_per_second NUMERIC,
  slow_queries_count INTEGER,
  deadlock_count INTEGER,
  table_size_mb JSONB, -- {table_name: size_mb}
  index_usage JSONB, -- {index_name: usage_stats}
  cache_hit_ratio NUMERIC,
  buffer_cache_usage_percent NUMERIC,
  checkpoint_frequency INTEGER,
  wal_size_mb NUMERIC,
  replication_lag_seconds NUMERIC,
  disk_usage_percent NUMERIC
);

CREATE TABLE public.api_rate_limits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  endpoint_pattern TEXT NOT NULL,
  rate_limit_per_minute INTEGER NOT NULL,
  rate_limit_per_hour INTEGER,
  rate_limit_per_day INTEGER,
  burst_limit INTEGER,
  is_active BOOLEAN NOT NULL DEFAULT true,
  applies_to TEXT NOT NULL DEFAULT 'authenticated', -- 'authenticated', 'anonymous', 'all'
  priority INTEGER DEFAULT 5,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  CONSTRAINT valid_applies_to CHECK (applies_to IN ('authenticated', 'anonymous', 'all'))
);

CREATE TABLE public.scaling_triggers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  trigger_name TEXT NOT NULL UNIQUE,
  metric_type TEXT NOT NULL,
  threshold_value NUMERIC NOT NULL,
  comparison_operator TEXT NOT NULL,
  action_type TEXT NOT NULL,
  action_config JSONB DEFAULT '{}',
  is_active BOOLEAN NOT NULL DEFAULT true,
  cooldown_minutes INTEGER DEFAULT 10,
  last_triggered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  
  CONSTRAINT valid_metric_type CHECK (metric_type IN ('cpu_usage', 'memory_usage', 'response_time', 'error_rate', 'connection_count')),
  CONSTRAINT valid_operator CHECK (comparison_operator IN ('>', '<', '>=', '<=', '=')),
  CONSTRAINT valid_action CHECK (action_type IN ('scale_up', 'scale_down', 'alert', 'restart'))
);

CREATE TABLE public.capacity_planning (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  planning_date DATE NOT NULL DEFAULT CURRENT_DATE,
  current_users INTEGER,
  projected_users_30d INTEGER,
  projected_users_90d INTEGER,
  current_storage_gb NUMERIC,
  projected_storage_gb NUMERIC,
  current_bandwidth_gb NUMERIC,
  projected_bandwidth_gb NUMERIC,
  database_size_gb NUMERIC,
  estimated_costs JSONB, -- {hosting: amount, storage: amount, bandwidth: amount}
  bottlenecks_identified TEXT[],
  scaling_recommendations TEXT[],
  action_items TEXT[],
  reviewed_by UUID REFERENCES auth.users(id),
  approved BOOLEAN DEFAULT false,
  
  UNIQUE(planning_date)
);

-- Enable RLS (service role access only for operational data)
ALTER TABLE public.performance_benchmarks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.database_performance_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.api_rate_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scaling_triggers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.capacity_planning ENABLE ROW LEVEL SECURITY;

-- Service role policies for operational access
CREATE POLICY "Service role can manage performance data" ON public.performance_benchmarks
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role can manage db metrics" ON public.database_performance_metrics
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role can manage rate limits" ON public.api_rate_limits
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role can manage scaling triggers" ON public.scaling_triggers
  FOR ALL USING (auth.role() = 'service_role');

CREATE POLICY "Service role can manage capacity planning" ON public.capacity_planning
  FOR ALL USING (auth.role() = 'service_role');

-- Create indexes for performance monitoring
CREATE INDEX idx_performance_benchmarks_timestamp ON public.performance_benchmarks(test_timestamp);
CREATE INDEX idx_performance_benchmarks_type ON public.performance_benchmarks(test_type);
CREATE INDEX idx_db_metrics_timestamp ON public.database_performance_metrics(metric_timestamp);
CREATE INDEX idx_rate_limits_active ON public.api_rate_limits(is_active);
CREATE INDEX idx_scaling_triggers_active ON public.scaling_triggers(is_active);
CREATE INDEX idx_capacity_planning_date ON public.capacity_planning(planning_date);

-- Create triggers for updated_at
CREATE TRIGGER update_api_rate_limits_updated_at
  BEFORE UPDATE ON public.api_rate_limits
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Create function to record database performance
CREATE OR REPLACE FUNCTION public.record_db_performance()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  active_conn INTEGER;
  total_conn INTEGER;
  cache_ratio NUMERIC;
BEGIN
  -- Get connection stats
  SELECT COUNT(*) INTO active_conn 
  FROM pg_stat_activity 
  WHERE state = 'active';
  
  SELECT COUNT(*) INTO total_conn 
  FROM pg_stat_activity;
  
  -- Get cache hit ratio
  SELECT 
    ROUND(
      100.0 * sum(blks_hit) / NULLIF(sum(blks_hit) + sum(blks_read), 0), 
      2
    ) INTO cache_ratio
  FROM pg_stat_database;
  
  -- Insert performance metrics
  INSERT INTO public.database_performance_metrics (
    active_connections,
    total_connections,
    cache_hit_ratio
  ) VALUES (
    active_conn,
    total_conn,
    COALESCE(cache_ratio, 0)
  );
END;
$$;

-- Insert default rate limits
INSERT INTO public.api_rate_limits (endpoint_pattern, rate_limit_per_minute, rate_limit_per_hour, applies_to) VALUES
('/api/auth/signup', 5, 20, 'anonymous'),
('/api/auth/signin', 10, 50, 'anonymous'),
('/api/profiles', 60, 1000, 'authenticated'),
('/api/matches', 30, 500, 'authenticated'),
('/api/messages', 120, 2000, 'authenticated'),
('/api/analytics', 100, 1500, 'authenticated'),
('/api/concierge', 20, 200, 'authenticated');

-- Insert default scaling triggers
INSERT INTO public.scaling_triggers (trigger_name, metric_type, threshold_value, comparison_operator, action_type, action_config) VALUES
('high_cpu_usage', 'cpu_usage', 80, '>', 'alert', '{"message": "High CPU usage detected", "severity": "warning"}'),
('very_high_cpu_usage', 'cpu_usage', 95, '>', 'scale_up', '{"instances": 2, "notify": true}'),
('high_memory_usage', 'memory_usage', 85, '>', 'alert', '{"message": "High memory usage detected", "severity": "warning"}'),
('slow_response_time', 'response_time', 2000, '>', 'alert', '{"message": "Slow response times detected", "severity": "critical"}'),
('high_error_rate', 'error_rate', 5, '>', 'alert', '{"message": "High error rate detected", "severity": "critical"}'),
('connection_overflow', 'connection_count', 80, '>', 'scale_up', '{"database_connections": true, "notify": true}');

-- Insert initial capacity planning
INSERT INTO public.capacity_planning (
  current_users, projected_users_30d, projected_users_90d,
  current_storage_gb, projected_storage_gb,
  current_bandwidth_gb, projected_bandwidth_gb,
  database_size_gb,
  estimated_costs,
  bottlenecks_identified,
  scaling_recommendations,
  action_items
) VALUES (
  0, 1000, 5000,
  1, 10,
  0.5, 5,
  0.1,
  '{"hosting": 100, "storage": 20, "bandwidth": 30}'::jsonb,
  ARRAY['Database connection limits', 'Image storage optimization', 'Edge function cold starts'],
  ARRAY['Implement connection pooling', 'Set up CDN for images', 'Add function warming'],
  ARRAY['Set up database monitoring', 'Configure auto-scaling', 'Implement caching layers']
);