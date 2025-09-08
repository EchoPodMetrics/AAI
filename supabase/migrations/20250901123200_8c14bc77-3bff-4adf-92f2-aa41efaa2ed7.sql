-- Real-time Communication & Voice Features System

-- Voice calls table for managing WebRTC calls
CREATE TABLE public.voice_calls (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  caller_id UUID NOT NULL,
  callee_id UUID NOT NULL,
  call_type TEXT NOT NULL DEFAULT 'voice', -- 'voice', 'video'
  status TEXT NOT NULL DEFAULT 'initiated', -- 'initiated', 'ringing', 'answered', 'ended', 'missed', 'declined'
  started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  answered_at TIMESTAMP WITH TIME ZONE,
  ended_at TIMESTAMP WITH TIME ZONE,
  duration_seconds INTEGER DEFAULT 0,
  end_reason TEXT, -- 'completed', 'declined', 'no_answer', 'connection_failed', 'cancelled'
  call_quality JSONB DEFAULT '{}', -- Quality metrics and feedback
  recording_url TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Voice messages table for async voice communication
CREATE TABLE public.voice_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  sender_id UUID NOT NULL,
  conversation_id UUID NOT NULL,
  audio_url TEXT NOT NULL,
  duration_seconds INTEGER NOT NULL,
  transcription TEXT,
  waveform_data JSONB, -- Audio waveform visualization data
  is_played BOOLEAN DEFAULT false,
  played_at TIMESTAMP WITH TIME ZONE,
  file_size_bytes INTEGER,
  audio_format TEXT DEFAULT 'webm', -- 'webm', 'mp3', 'wav'
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Real-time presence tracking
CREATE TABLE public.user_presence (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'offline', -- 'online', 'away', 'busy', 'offline'
  last_seen TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  current_activity TEXT, -- 'browsing', 'chatting', 'in_call', 'typing'
  device_info JSONB DEFAULT '{}',
  location_sharing BOOLEAN DEFAULT false,
  current_location JSONB DEFAULT '{}',
  presence_settings JSONB DEFAULT '{}', -- Privacy settings for presence
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Typing indicators for real-time messaging
CREATE TABLE public.typing_indicators (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  conversation_id UUID NOT NULL,
  is_typing BOOLEAN DEFAULT false,
  started_typing_at TIMESTAMP WITH TIME ZONE,
  last_typing_update TIMESTAMP WITH TIME ZONE DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, conversation_id)
);

-- WebRTC signaling data for peer connections
CREATE TABLE public.webrtc_signals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  call_id UUID NOT NULL,
  sender_id UUID NOT NULL,
  recipient_id UUID NOT NULL,
  signal_type TEXT NOT NULL, -- 'offer', 'answer', 'ice-candidate', 'hangup'
  signal_data JSONB NOT NULL,
  processed BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Communication preferences and settings
CREATE TABLE public.communication_preferences (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE,
  voice_calls_enabled BOOLEAN DEFAULT true,
  video_calls_enabled BOOLEAN DEFAULT true,
  voice_messages_enabled BOOLEAN DEFAULT true,
  auto_download_voice_messages BOOLEAN DEFAULT false,
  call_notifications BOOLEAN DEFAULT true,
  typing_indicators_enabled BOOLEAN DEFAULT true,
  read_receipts_enabled BOOLEAN DEFAULT true,
  presence_sharing BOOLEAN DEFAULT true,
  quiet_hours_start TIME,
  quiet_hours_end TIME,
  blocked_users UUID[] DEFAULT '{}',
  preferred_audio_quality TEXT DEFAULT 'high', -- 'low', 'medium', 'high'
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Call analytics and quality metrics
CREATE TABLE public.call_analytics (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  call_id UUID NOT NULL,
  user_id UUID NOT NULL,
  connection_quality JSONB DEFAULT '{}', -- Bandwidth, latency, packet loss
  audio_quality_score INTEGER, -- 1-5 rating
  technical_issues JSONB DEFAULT '{}', -- Connection problems, audio issues
  user_feedback JSONB DEFAULT '{}', -- User rating and comments
  network_info JSONB DEFAULT '{}', -- Network type, provider info
  device_info JSONB DEFAULT '{}', -- Device capabilities and settings
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on all communication tables
ALTER TABLE public.voice_calls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.voice_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_presence ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.typing_indicators ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webrtc_signals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.communication_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.call_analytics ENABLE ROW LEVEL SECURITY;

-- RLS Policies for voice calls
CREATE POLICY "Users can view their own calls"
ON public.voice_calls
FOR SELECT
USING (auth.uid() = caller_id OR auth.uid() = callee_id);

CREATE POLICY "Users can create calls they initiate"
ON public.voice_calls
FOR INSERT
WITH CHECK (auth.uid() = caller_id);

CREATE POLICY "Users can update their calls"
ON public.voice_calls
FOR UPDATE
USING (auth.uid() = caller_id OR auth.uid() = callee_id);

-- RLS Policies for voice messages
CREATE POLICY "Users can view voice messages in their conversations"
ON public.voice_messages
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM conversations c
    WHERE c.id = voice_messages.conversation_id 
    AND (c.participant_1 = auth.uid() OR c.participant_2 = auth.uid())
  )
);

CREATE POLICY "Users can send voice messages to their conversations"
ON public.voice_messages
FOR INSERT
WITH CHECK (
  auth.uid() = sender_id AND
  EXISTS (
    SELECT 1 FROM conversations c
    WHERE c.id = voice_messages.conversation_id 
    AND (c.participant_1 = auth.uid() OR c.participant_2 = auth.uid())
  )
);

CREATE POLICY "Users can update their own voice messages"
ON public.voice_messages
FOR UPDATE
USING (auth.uid() = sender_id);

-- RLS Policies for user presence
CREATE POLICY "Users can view presence of users they can interact with"
ON public.user_presence
FOR SELECT
USING (
  user_id = auth.uid() OR
  EXISTS (
    SELECT 1 FROM conversations c
    WHERE (c.participant_1 = auth.uid() AND c.participant_2 = user_presence.user_id)
    OR (c.participant_2 = auth.uid() AND c.participant_1 = user_presence.user_id)
  )
);

CREATE POLICY "Users can manage their own presence"
ON public.user_presence
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- RLS Policies for typing indicators
CREATE POLICY "Users can view typing in their conversations"
ON public.typing_indicators
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM conversations c
    WHERE c.id = typing_indicators.conversation_id 
    AND (c.participant_1 = auth.uid() OR c.participant_2 = auth.uid())
  )
);

CREATE POLICY "Users can manage their own typing indicators"
ON public.typing_indicators
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- RLS Policies for WebRTC signals
CREATE POLICY "Users can view signals for their calls"
ON public.webrtc_signals
FOR SELECT
USING (auth.uid() = sender_id OR auth.uid() = recipient_id);

CREATE POLICY "Users can send WebRTC signals"
ON public.webrtc_signals
FOR INSERT
WITH CHECK (auth.uid() = sender_id);

CREATE POLICY "Users can update signals they sent"
ON public.webrtc_signals
FOR UPDATE
USING (auth.uid() = sender_id OR auth.uid() = recipient_id);

-- RLS Policies for communication preferences
CREATE POLICY "Users can manage their own communication preferences"
ON public.communication_preferences
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);

-- RLS Policies for call analytics
CREATE POLICY "Users can view analytics for their calls"
ON public.call_analytics
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create analytics for their calls"
ON public.call_analytics
FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Service role can manage all communication data
CREATE POLICY "Service role can manage voice calls"
ON public.voice_calls
FOR ALL
USING (auth.role() = 'service_role');

CREATE POLICY "Service role can manage voice messages"
ON public.voice_messages
FOR ALL
USING (auth.role() = 'service_role');

CREATE POLICY "Service role can manage presence"
ON public.user_presence
FOR ALL
USING (auth.role() = 'service_role');

CREATE POLICY "Service role can manage WebRTC signals"
ON public.webrtc_signals
FOR ALL
USING (auth.role() = 'service_role');

CREATE POLICY "Service role can manage call analytics"
ON public.call_analytics
FOR ALL
USING (auth.role() = 'service_role');

-- Indexes for performance
CREATE INDEX idx_voice_calls_caller ON public.voice_calls(caller_id);
CREATE INDEX idx_voice_calls_callee ON public.voice_calls(callee_id);
CREATE INDEX idx_voice_calls_status ON public.voice_calls(status);
CREATE INDEX idx_voice_calls_created_at ON public.voice_calls(created_at);

CREATE INDEX idx_voice_messages_conversation ON public.voice_messages(conversation_id);
CREATE INDEX idx_voice_messages_sender ON public.voice_messages(sender_id);
CREATE INDEX idx_voice_messages_created_at ON public.voice_messages(created_at);

CREATE INDEX idx_user_presence_user_id ON public.user_presence(user_id);
CREATE INDEX idx_user_presence_status ON public.user_presence(status);
CREATE INDEX idx_user_presence_last_seen ON public.user_presence(last_seen);

CREATE INDEX idx_typing_indicators_conversation ON public.typing_indicators(conversation_id);
CREATE INDEX idx_typing_indicators_user ON public.typing_indicators(user_id);

CREATE INDEX idx_webrtc_signals_call ON public.webrtc_signals(call_id);
CREATE INDEX idx_webrtc_signals_recipient ON public.webrtc_signals(recipient_id);
CREATE INDEX idx_webrtc_signals_processed ON public.webrtc_signals(processed);

-- Triggers for automatic timestamp updates
CREATE TRIGGER update_voice_calls_updated_at
  BEFORE UPDATE ON public.voice_calls
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_voice_messages_updated_at
  BEFORE UPDATE ON public.voice_messages
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_user_presence_updated_at
  BEFORE UPDATE ON public.user_presence
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_communication_preferences_updated_at
  BEFORE UPDATE ON public.communication_preferences
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Function to update user presence automatically
CREATE OR REPLACE FUNCTION public.update_user_presence(
  p_user_id UUID,
  p_status TEXT DEFAULT 'online',
  p_activity TEXT DEFAULT NULL
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO user_presence (user_id, status, current_activity)
  VALUES (p_user_id, p_status, p_activity)
  ON CONFLICT (user_id) 
  DO UPDATE SET
    status = EXCLUDED.status,
    current_activity = EXCLUDED.current_activity,
    last_seen = now(),
    updated_at = now();
END;
$$;

-- Function to clean up old WebRTC signals
CREATE OR REPLACE FUNCTION public.cleanup_old_webrtc_signals()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Delete processed signals older than 1 hour
  DELETE FROM webrtc_signals 
  WHERE processed = true 
    AND created_at < (now() - interval '1 hour');
    
  -- Delete unprocessed signals older than 5 minutes (likely connection failed)
  DELETE FROM webrtc_signals 
  WHERE processed = false 
    AND created_at < (now() - interval '5 minutes');
END;
$$;

-- Function to get conversation participants' presence
CREATE OR REPLACE FUNCTION public.get_conversation_presence(conversation_uuid UUID)
RETURNS TABLE(user_id UUID, status TEXT, last_seen TIMESTAMP WITH TIME ZONE, current_activity TEXT)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    up.user_id,
    up.status,
    up.last_seen,
    up.current_activity
  FROM user_presence up
  WHERE up.user_id IN (
    SELECT c.participant_1 FROM conversations c WHERE c.id = conversation_uuid
    UNION
    SELECT c.participant_2 FROM conversations c WHERE c.id = conversation_uuid
  );
END;
$$;

-- Insert default communication preferences for existing users
INSERT INTO public.communication_preferences (user_id)
SELECT user_id FROM public.profiles
WHERE user_id NOT IN (SELECT user_id FROM public.communication_preferences);

COMMENT ON TABLE public.voice_calls IS 'Tracks voice and video calls between users';
COMMENT ON TABLE public.voice_messages IS 'Stores voice messages sent in conversations';
COMMENT ON TABLE public.user_presence IS 'Real-time presence status for users';
COMMENT ON TABLE public.typing_indicators IS 'Real-time typing indicators for conversations';
COMMENT ON TABLE public.webrtc_signals IS 'WebRTC signaling data for peer connections';
COMMENT ON TABLE public.communication_preferences IS 'User preferences for communication features';
COMMENT ON TABLE public.call_analytics IS 'Analytics and quality metrics for calls';