-- Create table to track user personality changes for subscription limits
CREATE TABLE public.user_personality_changes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  personality_type TEXT NOT NULL,
  avatar_id TEXT,
  voice_id TEXT,
  change_type TEXT NOT NULL DEFAULT 'customization', -- customization, purchase, etc.
  cost_cents INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.user_personality_changes ENABLE ROW LEVEL SECURITY;

-- Create policies for user personality changes
CREATE POLICY "Users can view their own personality changes" 
ON public.user_personality_changes 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own personality changes" 
ON public.user_personality_changes 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own personality changes" 
ON public.user_personality_changes 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Service role can manage all records
CREATE POLICY "Service role can manage all personality changes" 
ON public.user_personality_changes 
FOR ALL 
USING (true);

-- Add trigger for automatic timestamp updates
CREATE TRIGGER update_user_personality_changes_updated_at
BEFORE UPDATE ON public.user_personality_changes
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();