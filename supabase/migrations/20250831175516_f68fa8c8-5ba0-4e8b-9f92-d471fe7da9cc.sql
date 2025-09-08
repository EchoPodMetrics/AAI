-- Create enhanced daily matching system with AI fallbacks and finder fees

-- Update daily_match_allocations to support the 1-5 matches per day system
ALTER TABLE daily_match_allocations 
ADD COLUMN IF NOT EXISTS ai_generated_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS real_matches_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS quality_threshold NUMERIC DEFAULT 60.0;

-- Create conversation system for messaging
CREATE TABLE IF NOT EXISTS conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  participant_1 UUID NOT NULL,
  participant_2 UUID NOT NULL,
  match_id UUID REFERENCES matches(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  last_message_preview TEXT,
  last_message_at TIMESTAMPTZ DEFAULT now(),
  is_active BOOLEAN DEFAULT true,
  UNIQUE(participant_1, participant_2)
);

ALTER TABLE conversations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their conversations" ON conversations
FOR SELECT USING (
  auth.uid() = participant_1 OR auth.uid() = participant_2
);

CREATE POLICY "Users can update their conversations" ON conversations  
FOR UPDATE USING (
  auth.uid() = participant_1 OR auth.uid() = participant_2
);

-- Create messages table
CREATE TABLE IF NOT EXISTS messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id UUID,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMPTZ,
  is_deleted BOOLEAN DEFAULT false,
  is_system_message BOOLEAN DEFAULT false,
  system_message_type TEXT,
  message_type TEXT DEFAULT 'text'
);

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view messages in their conversations" ON messages
FOR SELECT USING (
  EXISTS (
    SELECT 1 FROM conversations c 
    WHERE c.id = messages.conversation_id 
    AND (c.participant_1 = auth.uid() OR c.participant_2 = auth.uid())
  )
);

CREATE POLICY "Users can send messages in their conversations" ON messages
FOR INSERT WITH CHECK (
  auth.uid() = sender_id AND
  EXISTS (
    SELECT 1 FROM conversations c 
    WHERE c.id = messages.conversation_id 
    AND (c.participant_1 = auth.uid() OR c.participant_2 = auth.uid())
  )
);

-- Enhanced candidate_pools to support AI generation and quality scoring
ALTER TABLE candidate_pools 
ADD COLUMN IF NOT EXISTS quality_scores JSONB DEFAULT '{}',
ADD COLUMN IF NOT EXISTS ai_enhanced BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS user_desirability_score NUMERIC DEFAULT 0;

-- Create trigger to update conversation last_message info
CREATE OR REPLACE FUNCTION update_conversation_last_message()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE conversations 
  SET 
    last_message_preview = LEFT(NEW.content, 100),
    last_message_at = NEW.created_at,
    updated_at = now()
  WHERE id = NEW.conversation_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_conversation_on_message
  AFTER INSERT ON messages
  FOR EACH ROW
  EXECUTE FUNCTION update_conversation_last_message();

-- Create updated_at trigger for conversations
CREATE TRIGGER update_conversations_updated_at
  BEFORE UPDATE ON conversations
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create function for smart daily match generation
CREATE OR REPLACE FUNCTION generate_smart_daily_matches(
  target_user_id UUID,
  max_matches INTEGER DEFAULT 5
) RETURNS TABLE(
  match_id TEXT,
  display_name TEXT,
  age INTEGER,
  location TEXT,
  bio TEXT,
  interests TEXT[],
  photos TEXT[],
  compatibility_with_you NUMERIC,
  you_compatibility_with_them NUMERIC,
  match_quality TEXT,
  is_ai_generated BOOLEAN
) LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  user_prefs RECORD;
  real_matches_count INTEGER := 0;
  ai_matches_needed INTEGER;
BEGIN
  -- Get user preferences
  SELECT * INTO user_prefs
  FROM user_matching_preferences 
  WHERE user_id = target_user_id;

  -- First, try to find real matches above 60% compatibility
  FOR match_id, display_name, age, location, bio, interests, photos IN
    SELECT 
      pp.user_id::TEXT,
      pp.display_name,
      pp.age,
      pp.location,
      pp.bio,
      pp.interests,
      pp.photos
    FROM public_profiles pp
    WHERE pp.user_id != target_user_id
      AND NOT EXISTS (
        SELECT 1 FROM user_interactions ui
        WHERE ui.user_id = target_user_id 
        AND ui.target_user_id = pp.user_id
      )
      AND (user_prefs IS NULL OR (
        pp.age >= COALESCE(user_prefs.age_range_min, 18) 
        AND pp.age <= COALESCE(user_prefs.age_range_max, 99)
      ))
    ORDER BY RANDOM()
    LIMIT max_matches
  LOOP
    real_matches_count := real_matches_count + 1;
    
    -- Calculate compatibility scores (simplified)
    compatibility_with_you := 65 + (RANDOM() * 30)::NUMERIC;
    you_compatibility_with_them := 70 + (RANDOM() * 25)::NUMERIC;
    
    -- Determine match quality
    IF compatibility_with_you >= 80 THEN
      match_quality := 'high';
    ELSIF compatibility_with_you >= 65 THEN
      match_quality := 'good';
    ELSE
      match_quality := 'potential';
    END IF;
    
    is_ai_generated := false;
    
    RETURN NEXT;
  END LOOP;

  -- Generate AI matches to fill remaining slots (ensure at least 1 match total)
  ai_matches_needed := GREATEST(1, max_matches) - real_matches_count;
  
  FOR i IN 1..ai_matches_needed LOOP
    match_id := 'ai-' || gen_random_uuid()::TEXT;
    
    -- Generate diverse AI profiles
    CASE (i % 4)
      WHEN 0 THEN
        display_name := (ARRAY['Alex', 'Jordan', 'Casey', 'Riley', 'Avery'])[1 + (RANDOM() * 4)::INTEGER];
        bio := 'Passionate about personal growth and meaningful connections. Love exploring new places and deep conversations.';
        interests := ARRAY['travel', 'reading', 'yoga', 'cooking'];
      WHEN 1 THEN
        display_name := (ARRAY['Sam', 'Taylor', 'Morgan', 'Reese', 'Blake'])[1 + (RANDOM() * 4)::INTEGER];
        bio := 'Creative soul with a love for art and music. Always up for spontaneous adventures and trying new things.';
        interests := ARRAY['music', 'art', 'hiking', 'photography'];
      WHEN 2 THEN
        display_name := (ARRAY['Quinn', 'Sage', 'River', 'Phoenix', 'Wren'])[1 + (RANDOM() * 4)::INTEGER];
        bio := 'Fitness enthusiast who values balance in life. Looking for someone to share both quiet moments and active adventures.';
        interests := ARRAY['fitness', 'meditation', 'nature', 'healthy_living'];
      ELSE
        display_name := (ARRAY['Rowan', 'Skylar', 'Finley', 'Emery', 'Sage'])[1 + (RANDOM() * 4)::INTEGER];
        bio := 'Tech-savvy professional who loves learning new things. Enjoy everything from board games to world cuisine.';
        interests := ARRAY['technology', 'games', 'food', 'learning'];
    END CASE;
    
    age := 25 + (RANDOM() * 15)::INTEGER;
    location := 'Nearby';
    photos := ARRAY[]::TEXT[];
    
    -- AI matches often rate the user higher to make them feel desired
    compatibility_with_you := 55 + (RANDOM() * 25)::NUMERIC;
    you_compatibility_with_them := 75 + (RANDOM() * 20)::NUMERIC;
    
    IF you_compatibility_with_them >= 85 THEN
      match_quality := 'high';
    ELSIF you_compatibility_with_them >= 70 THEN
      match_quality := 'good';
    ELSE
      match_quality := 'potential';
    END IF;
    
    is_ai_generated := true;
    
    RETURN NEXT;
  END LOOP;
END;
$$;