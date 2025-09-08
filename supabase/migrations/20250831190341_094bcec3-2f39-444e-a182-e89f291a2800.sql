-- Create messages table for real-time chat
CREATE TABLE public.messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  recipient_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  message_type TEXT DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'voice', 'emoji')),
  status TEXT DEFAULT 'sent' CHECK (status IN ('sent', 'delivered', 'read')),
  reply_to_id UUID REFERENCES public.messages(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  is_deleted BOOLEAN DEFAULT false
);

-- Create conversations table to track chat relationships
CREATE TABLE public.conversations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  participant_1_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  participant_2_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  last_message_id UUID REFERENCES public.messages(id) ON DELETE SET NULL,
  last_activity_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(participant_1_id, participant_2_id)
);

-- Create message_read_status table to track read receipts
CREATE TABLE public.message_read_status (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  message_id UUID NOT NULL REFERENCES public.messages(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  read_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(message_id, user_id)
);

-- Enable Row Level Security
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_read_status ENABLE ROW LEVEL SECURITY;

-- RLS Policies for messages
CREATE POLICY "Users can view messages they sent or received" 
ON public.messages 
FOR SELECT 
USING (auth.uid() = sender_id OR auth.uid() = recipient_id);

CREATE POLICY "Users can send messages" 
ON public.messages 
FOR INSERT 
WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Users can update their own messages" 
ON public.messages 
FOR UPDATE 
USING (auth.uid() = sender_id);

CREATE POLICY "Users can delete their own messages" 
ON public.messages 
FOR DELETE 
USING (auth.uid() = sender_id);

-- RLS Policies for conversations
CREATE POLICY "Users can view their conversations" 
ON public.conversations 
FOR SELECT 
USING (auth.uid() = participant_1_id OR auth.uid() = participant_2_id);

CREATE POLICY "Users can create conversations" 
ON public.conversations 
FOR INSERT 
WITH CHECK (auth.uid() = participant_1_id OR auth.uid() = participant_2_id);

CREATE POLICY "Users can update their conversations" 
ON public.conversations 
FOR UPDATE 
USING (auth.uid() = participant_1_id OR auth.uid() = participant_2_id);

-- RLS Policies for message_read_status
CREATE POLICY "Users can view read status for their messages" 
ON public.message_read_status 
FOR SELECT 
USING (
  auth.uid() = user_id OR 
  EXISTS (
    SELECT 1 FROM public.messages m 
    WHERE m.id = message_read_status.message_id 
    AND m.sender_id = auth.uid()
  )
);

CREATE POLICY "Users can mark messages as read" 
ON public.message_read_status 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Create indexes for performance
CREATE INDEX idx_messages_sender_recipient ON public.messages(sender_id, recipient_id);
CREATE INDEX idx_messages_created_at ON public.messages(created_at DESC);
CREATE INDEX idx_conversations_participants ON public.conversations(participant_1_id, participant_2_id);
CREATE INDEX idx_conversations_last_activity ON public.conversations(last_activity_at DESC);
CREATE INDEX idx_message_read_status_message ON public.message_read_status(message_id);

-- Create function to update conversation last_activity
CREATE OR REPLACE FUNCTION public.update_conversation_activity()
RETURNS TRIGGER AS $$
BEGIN
  -- Update conversation last_activity when new message is sent
  UPDATE public.conversations 
  SET 
    last_message_id = NEW.id,
    last_activity_at = NEW.created_at,
    updated_at = now()
  WHERE 
    (participant_1_id = NEW.sender_id AND participant_2_id = NEW.recipient_id) OR
    (participant_1_id = NEW.recipient_id AND participant_2_id = NEW.sender_id);
  
  -- If conversation doesn't exist, create it
  IF NOT FOUND THEN
    INSERT INTO public.conversations (
      participant_1_id, 
      participant_2_id, 
      last_message_id, 
      last_activity_at
    ) VALUES (
      LEAST(NEW.sender_id, NEW.recipient_id),
      GREATEST(NEW.sender_id, NEW.recipient_id),
      NEW.id,
      NEW.created_at
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update conversation activity
CREATE TRIGGER update_conversation_activity_trigger
AFTER INSERT ON public.messages
FOR EACH ROW
EXECUTE FUNCTION public.update_conversation_activity();

-- Create function to get conversation with user details
CREATE OR REPLACE FUNCTION public.get_user_conversations()
RETURNS TABLE(
  conversation_id UUID,
  other_user_id UUID,
  other_user_name TEXT,
  last_message_content TEXT,
  last_message_sender_id UUID,
  last_activity_at TIMESTAMP WITH TIME ZONE,
  unread_count BIGINT
) 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    c.id as conversation_id,
    CASE 
      WHEN c.participant_1_id = auth.uid() THEN c.participant_2_id
      ELSE c.participant_1_id
    END as other_user_id,
    CASE 
      WHEN c.participant_1_id = auth.uid() THEN p2.display_name
      ELSE p1.display_name
    END as other_user_name,
    m.content as last_message_content,
    m.sender_id as last_message_sender_id,
    c.last_activity_at,
    (
      SELECT COUNT(*)
      FROM public.messages msg
      WHERE (
        (msg.sender_id = CASE WHEN c.participant_1_id = auth.uid() THEN c.participant_2_id ELSE c.participant_1_id END)
        AND msg.recipient_id = auth.uid()
        AND msg.status != 'read'
      )
    ) as unread_count
  FROM public.conversations c
  LEFT JOIN public.profiles p1 ON p1.user_id = c.participant_1_id
  LEFT JOIN public.profiles p2 ON p2.user_id = c.participant_2_id
  LEFT JOIN public.messages m ON m.id = c.last_message_id
  WHERE c.participant_1_id = auth.uid() OR c.participant_2_id = auth.uid()
  ORDER BY c.last_activity_at DESC;
END;
$$;