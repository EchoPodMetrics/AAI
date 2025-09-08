-- Enable RLS on public tables missing it and add minimal, safe policies

-- 1) plan_allowances: configuration table, should be publicly readable
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relname = 'plan_allowances' AND c.relrowsecurity = true
  ) THEN
    EXECUTE 'ALTER TABLE public.plan_allowances ENABLE ROW LEVEL SECURITY';
  END IF;
END $$;

-- Create SELECT policy if not exists
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'plan_allowances' AND policyname = 'public_read_plan_allowances'
  ) THEN
    EXECUTE $$
      CREATE POLICY public_read_plan_allowances
      ON public.plan_allowances
      FOR SELECT
      USING (true);
    $$;
  END IF;
END $$;

-- 2) usage_counters: per-user usage; only the owner should read
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relname = 'usage_counters' AND c.relrowsecurity = true
  ) THEN
    EXECUTE 'ALTER TABLE public.usage_counters ENABLE ROW LEVEL SECURITY';
  END IF;
END $$;

-- Allow users to read ONLY their own counters
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'usage_counters' AND policyname = 'own_usage_counters_select'
  ) THEN
    EXECUTE $$
      CREATE POLICY own_usage_counters_select
      ON public.usage_counters
      FOR SELECT
      USING (auth.uid() = user_id);
    $$;
  END IF;
END $$;
