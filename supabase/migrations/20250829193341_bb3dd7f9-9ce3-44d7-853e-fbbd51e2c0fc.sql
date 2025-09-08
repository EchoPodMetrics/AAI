-- Create tables for concierge operations
CREATE TABLE IF NOT EXISTS public.concierge_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('candidates','outreach','schedule','coach')),
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','in_progress','done','failed')),
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  scheduled_for TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.concierge_activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  action TEXT NOT NULL,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.concierge_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.concierge_activity_log ENABLE ROW LEVEL SECURITY;

-- Policies for concierge_tasks
CREATE POLICY IF NOT EXISTS "Users can insert their own concierge tasks"
ON public.concierge_tasks
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can view their own concierge tasks"
ON public.concierge_tasks
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can update their own concierge tasks"
ON public.concierge_tasks
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

-- Policies for concierge_activity_log
CREATE POLICY IF NOT EXISTS "Users can insert their own concierge logs"
ON public.concierge_activity_log
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY IF NOT EXISTS "Users can view their own concierge logs"
ON public.concierge_activity_log
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Trigger for updated_at
CREATE TRIGGER IF NOT EXISTS update_concierge_tasks_updated_at
  BEFORE UPDATE ON public.concierge_tasks
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Indexes
CREATE INDEX IF NOT EXISTS idx_concierge_tasks_user_type ON public.concierge_tasks(user_id, type);
CREATE INDEX IF NOT EXISTS idx_concierge_tasks_status ON public.concierge_tasks(status);
CREATE INDEX IF NOT EXISTS idx_concierge_logs_user ON public.concierge_activity_log(user_id);