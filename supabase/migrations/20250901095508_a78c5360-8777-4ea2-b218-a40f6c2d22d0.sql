-- Drop existing enum if it exists and recreate
DROP TYPE IF EXISTS verification_type CASCADE;
DROP TYPE IF EXISTS verification_status CASCADE;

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