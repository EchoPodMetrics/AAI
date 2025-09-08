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

-- Add triggers
CREATE TRIGGER update_meeting_commitments_updated_at
  BEFORE UPDATE ON public.meeting_commitments
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();