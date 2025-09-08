-- Enable RLS on public tables missing it and add minimal, safe policies

-- Enable RLS on plan_allowances table if not already enabled
ALTER TABLE public.plan_allowances ENABLE ROW LEVEL SECURITY;

-- Create public read policy for plan_allowances (configuration table should be readable by all)
CREATE POLICY public_read_plan_allowances
ON public.plan_allowances
FOR SELECT
USING (true);

-- Enable RLS on usage_counters table if not already enabled
ALTER TABLE public.usage_counters ENABLE ROW LEVEL SECURITY;

-- Create policy for usage_counters (users can only read their own usage)
CREATE POLICY own_usage_counters_select
ON public.usage_counters
FOR SELECT
USING (auth.uid() = user_id);