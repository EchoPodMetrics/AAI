-- Create missing concierge_conversations table
CREATE TABLE public.concierge_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  conversation_data jsonb NOT NULL DEFAULT '[]'::jsonb,
  last_message_at timestamp with time zone DEFAULT now(),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.concierge_conversations ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own conversations" 
ON public.concierge_conversations 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own conversations" 
ON public.concierge_conversations 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own conversations" 
ON public.concierge_conversations 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create missing user_concierge_preferences table  
CREATE TABLE public.user_concierge_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  communication_style text,
  response_frequency text DEFAULT 'balanced',
  personality_type text,
  coaching_focus text[] DEFAULT ARRAY[]::text[],
  privacy_level text DEFAULT 'standard',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.user_concierge_preferences ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own concierge preferences" 
ON public.user_concierge_preferences 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own concierge preferences" 
ON public.user_concierge_preferences 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own concierge preferences" 
ON public.user_concierge_preferences 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Add updated_at triggers
CREATE TRIGGER update_concierge_conversations_updated_at
BEFORE UPDATE ON public.concierge_conversations
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_concierge_preferences_updated_at
BEFORE UPDATE ON public.user_concierge_preferences
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();