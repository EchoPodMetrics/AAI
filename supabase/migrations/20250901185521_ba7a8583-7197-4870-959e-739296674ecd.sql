-- Create policies only if they don't already exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE polname = 'Users can view their own shield status' AND polrelid = 'public.user_shield_status'::regclass
  ) THEN
    EXECUTE $$
      CREATE POLICY "Users can view their own shield status"
      ON public.user_shield_status
      FOR SELECT
      USING (auth.uid() = user_id);
    $$;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE polname = 'Users can upsert their own shield status' AND polrelid = 'public.user_shield_status'::regclass
  ) THEN
    EXECUTE $$
      CREATE POLICY "Users can upsert their own shield status"
      ON public.user_shield_status
      FOR ALL
      USING (auth.uid() = user_id)
      WITH CHECK (auth.uid() = user_id);
    $$;
  END IF;
END
$$;