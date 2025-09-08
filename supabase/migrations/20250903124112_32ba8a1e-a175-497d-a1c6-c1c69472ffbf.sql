-- Create multiplayer swipe sessions table
CREATE TABLE public.multiplayer_swipe_sessions (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  match_id UUID NOT NULL,
  participant_1_id UUID,
  participant_2_id UUID,
  current_item_index INTEGER NOT NULL DEFAULT 0,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  participant_1_swipes JSONB NOT NULL DEFAULT '{}'::jsonb,
  participant_2_swipes JSONB NOT NULL DEFAULT '{}'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.multiplayer_swipe_sessions ENABLE ROW LEVEL SECURITY;

-- Create policies for multiplayer swipe sessions
CREATE POLICY "Users can view sessions they participate in"
ON public.multiplayer_swipe_sessions 
FOR SELECT 
USING (
  (participant_1_id = auth.uid()) OR 
  (participant_2_id = auth.uid())
);

CREATE POLICY "Users can create sessions for their matches"
ON public.multiplayer_swipe_sessions 
FOR INSERT 
WITH CHECK (
  (participant_1_id = auth.uid()) OR 
  (participant_2_id = auth.uid())
);

CREATE POLICY "Users can update sessions they participate in"
ON public.multiplayer_swipe_sessions 
FOR UPDATE 
USING (
  (participant_1_id = auth.uid()) OR 
  (participant_2_id = auth.uid())
);

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_multiplayer_swipe_sessions_updated_at
BEFORE UPDATE ON public.multiplayer_swipe_sessions
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Enable realtime for multiplayer sessions
ALTER PUBLICATION supabase_realtime ADD TABLE public.multiplayer_swipe_sessions;