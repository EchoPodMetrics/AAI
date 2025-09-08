-- Add missing RLS policies for all tables
-- Concierge personalities - public read access
DO $$ BEGIN
  CREATE POLICY "Anyone can view active personalities" ON public.concierge_personalities FOR SELECT USING (is_active = true);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Concierge activity log - users can view their own
DO $$ BEGIN
  CREATE POLICY "Users can view their own activity" ON public.concierge_activity_log FOR SELECT USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- Content moderation queue - users can view their own
DO $$ BEGIN
  CREATE POLICY "Users can view their own moderation items" ON public.content_moderation_queue FOR SELECT USING (auth.uid() = user_id);
EXCEPTION WHEN duplicate_object THEN NULL; END $$;