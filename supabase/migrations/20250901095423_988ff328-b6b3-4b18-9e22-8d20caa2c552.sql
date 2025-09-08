-- Create verification types enum
CREATE TYPE verification_type AS ENUM (
  'drivers_license',
  'police_clearance', 
  'passport',
  'medical_std_test'
);

-- Create verification status enum
CREATE TYPE verification_status AS ENUM (
  'pending',
  'approved',
  'rejected',
  'expired'
);

-- Create user verifications table
CREATE TABLE public.user_verifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  verification_type verification_type NOT NULL,
  document_path TEXT,
  status verification_status NOT NULL DEFAULT 'pending',
  verified_at TIMESTAMP WITH TIME ZONE,
  expires_at TIMESTAMP WITH TIME ZONE,
  reviewer_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(user_id, verification_type)
);

-- Enable RLS
ALTER TABLE public.user_verifications ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own verifications" 
ON public.user_verifications 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own verifications" 
ON public.user_verifications 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own verifications" 
ON public.user_verifications 
FOR UPDATE 
USING (auth.uid() = user_id);

-- Create verification status reveals table (for $5 payments)
CREATE TABLE public.verification_reveals (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  requester_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  target_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  payment_amount NUMERIC NOT NULL DEFAULT 5.00,
  payment_status TEXT NOT NULL DEFAULT 'pending',
  revealed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(requester_id, target_user_id)
);

-- Enable RLS
ALTER TABLE public.verification_reveals ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own reveals" 
ON public.verification_reveals 
FOR SELECT 
USING (auth.uid() = requester_id OR auth.uid() = target_user_id);

CREATE POLICY "Users can create verification reveals" 
ON public.verification_reveals 
FOR INSERT 
WITH CHECK (auth.uid() = requester_id);

-- Create meeting commitments table
CREATE TABLE public.meeting_commitments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  match_id UUID NOT NULL,
  user1_committed BOOLEAN NOT NULL DEFAULT false,
  user2_committed BOOLEAN NOT NULL DEFAULT false,
  both_committed_at TIMESTAMP WITH TIME ZONE,
  meeting_scheduled_for TIMESTAMP WITH TIME ZONE,
  std_waiver_user1 BOOLEAN NOT NULL DEFAULT false,
  std_waiver_user2 BOOLEAN NOT NULL DEFAULT false,
  personal_info_exchanged BOOLEAN NOT NULL DEFAULT false,
  first_meeting_completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.meeting_commitments ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can manage meeting commitments for their matches" 
ON public.meeting_commitments 
FOR ALL 
USING (EXISTS (
  SELECT 1 FROM matches m 
  WHERE m.id = meeting_commitments.match_id 
    AND (m.user1_id = auth.uid() OR m.user2_id = auth.uid())
))
WITH CHECK (EXISTS (
  SELECT 1 FROM matches m 
  WHERE m.id = meeting_commitments.match_id 
    AND (m.user1_id = auth.uid() OR m.user2_id = auth.uid())
));

-- Create function to calculate verification score
CREATE OR REPLACE FUNCTION public.calculate_verification_score(target_user_id UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  score INTEGER := 0;
BEGIN
  -- Count approved verifications (1 point each, max 5 stars)
  SELECT COUNT(*) INTO score
  FROM user_verifications 
  WHERE user_id = target_user_id 
    AND status = 'approved'
    AND (expires_at IS NULL OR expires_at > now());
    
  -- Add base point for being verified user
  IF score > 0 THEN
    score := score + 1;
  END IF;
  
  RETURN LEAST(score, 5); -- Cap at 5 stars
END;
$$;

-- Create function to get anonymous profile for matching
CREATE OR REPLACE FUNCTION public.get_anonymous_profile(target_user_id UUID, requester_id UUID)
RETURNS TABLE(
  user_id UUID,
  age INTEGER,
  location TEXT,
  bio TEXT,
  interests TEXT[],
  mbti_type TEXT,
  love_language TEXT,
  education_level TEXT,
  profession TEXT,
  height INTEGER,
  body_type TEXT,
  verification_score INTEGER,
  can_reveal_verification BOOLEAN,
  has_revealed_verification BOOLEAN,
  is_committed_to_meet BOOLEAN
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  meeting_commitment RECORD;
  reveal_record RECORD;
BEGIN
  -- Check if both users are committed to meet
  SELECT * INTO meeting_commitment
  FROM meeting_commitments mc
  JOIN matches m ON mc.match_id = m.id
  WHERE (m.user1_id = requester_id AND m.user2_id = target_user_id)
     OR (m.user1_id = target_user_id AND m.user2_id = requester_id);
     
  -- Check verification reveal status
  SELECT * INTO reveal_record
  FROM verification_reveals
  WHERE requester_id = get_anonymous_profile.requester_id 
    AND target_user_id = get_anonymous_profile.target_user_id
    AND payment_status = 'completed';

  RETURN QUERY
  SELECT 
    pp.user_id,
    pp.age,
    pp.location,
    pp.bio,
    pp.interests,
    pp.mbti_type,
    pp.love_language,
    pp.education_level,
    pp.profession,
    pp.height,
    pp.body_type,
    public.calculate_verification_score(pp.user_id) as verification_score,
    (meeting_commitment.both_committed_at IS NOT NULL) as can_reveal_verification,
    (reveal_record.id IS NOT NULL) as has_revealed_verification,
    (meeting_commitment.both_committed_at IS NOT NULL) as is_committed_to_meet
  FROM public_profiles pp
  WHERE pp.user_id = target_user_id;
END;
$$;

-- Add trigger to update verification scores
CREATE OR REPLACE FUNCTION public.update_verification_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_user_verifications_updated_at
  BEFORE UPDATE ON public.user_verifications
  FOR EACH ROW
  EXECUTE FUNCTION public.update_verification_updated_at();

CREATE TRIGGER update_meeting_commitments_updated_at
  BEFORE UPDATE ON public.meeting_commitments
  FOR EACH ROW
  EXECUTE FUNCTION public.update_verification_updated_at();