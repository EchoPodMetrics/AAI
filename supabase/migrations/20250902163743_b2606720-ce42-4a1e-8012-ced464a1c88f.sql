-- Add missing columns to profiles table
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS cloaked_name TEXT;

-- Create concierge_personalities table
CREATE TABLE IF NOT EXISTS public.concierge_personalities (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  traits JSONB DEFAULT '[]',
  avatar_url TEXT,
  voice_id TEXT,
  service_type TEXT DEFAULT 'dating_coach',
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for concierge_personalities
ALTER TABLE public.concierge_personalities ENABLE ROW LEVEL SECURITY;

-- Create policy for public read access to active personalities
CREATE POLICY "Anyone can view active personalities" 
ON public.concierge_personalities 
FOR SELECT 
USING (is_active = true);

-- Create concierge_activity_log table
CREATE TABLE IF NOT EXISTS public.concierge_activity_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL,
  description TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for concierge_activity_log
ALTER TABLE public.concierge_activity_log ENABLE ROW LEVEL SECURITY;

-- Create policy for users to view their own activity
CREATE POLICY "Users can view their own activity" 
ON public.concierge_activity_log 
FOR SELECT 
USING (auth.uid() = user_id);

-- Create content_moderation_queue table
CREATE TABLE IF NOT EXISTS public.content_moderation_queue (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content_type TEXT NOT NULL,
  content_id TEXT,
  content_text TEXT,
  violation_types JSONB DEFAULT '[]',
  moderation_status TEXT DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS for content_moderation_queue
ALTER TABLE public.content_moderation_queue ENABLE ROW LEVEL SECURITY;

-- Create policy for users to view their own moderation items
CREATE POLICY "Users can view their own moderation items" 
ON public.content_moderation_queue 
FOR SELECT 
USING (auth.uid() = user_id);

-- Create function for pending concierge charges
CREATE OR REPLACE FUNCTION get_pending_concierge_charges(user_uuid UUID)
RETURNS TABLE(id UUID, amount INTEGER, description TEXT, created_at TIMESTAMPTZ) 
LANGUAGE plpgsql 
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Return empty for now - this would be implemented with actual charge tracking
  RETURN QUERY
  SELECT 
    gen_random_uuid() as id,
    0 as amount,
    'No pending charges' as description,
    now() as created_at
  WHERE false; -- Returns no rows
END;
$$;

-- Insert some default concierge personalities
INSERT INTO public.concierge_personalities (name, description, traits, service_type, is_active) VALUES
('Sophia - The Supportive Coach', 'Warm, empathetic, and encouraging dating coach', '["Supportive", "Empathetic", "Encouraging", "Warm"]', 'dating_coach', true),
('Marcus - The Confident Strategist', 'Direct, strategic, and results-focused dating advisor', '["Confident", "Strategic", "Direct", "Results-focused"]', 'dating_coach', true),
('Luna - The Creative Assistant', 'Creative, innovative, and detail-oriented personal assistant', '["Creative", "Innovative", "Detail-oriented", "Organized"]', 'personal_assistant', true),
('Alex - The Efficient Organizer', 'Systematic, efficient, and highly organized assistant', '["Systematic", "Efficient", "Organized", "Reliable"]', 'personal_assistant', true)
ON CONFLICT DO NOTHING;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER IF NOT EXISTS update_concierge_personalities_updated_at
  BEFORE UPDATE ON public.concierge_personalities
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER IF NOT EXISTS update_content_moderation_queue_updated_at
  BEFORE UPDATE ON public.content_moderation_queue
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();