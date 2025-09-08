-- Add cloaked name functionality for anonymous matching
ALTER TABLE public.profiles 
ADD COLUMN cloaked_name TEXT;

-- Add index for better performance
CREATE INDEX idx_profiles_cloaked_name ON public.profiles(cloaked_name);

-- Create function to calculate verification score
CREATE OR REPLACE FUNCTION public.calculate_verification_score(user_id_param UUID)
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  score INTEGER := 0;
  verification_count INTEGER;
BEGIN
  -- Count approved verifications
  SELECT COUNT(*) INTO verification_count
  FROM user_verifications uv
  WHERE uv.user_id = user_id_param 
    AND uv.status = 'approved';
  
  -- Base score: 1 point per verification + 1 bonus if any verifications exist
  score := verification_count;
  IF verification_count > 0 THEN
    score := score + 1;
  END IF;
  
  -- Cap at 5
  RETURN LEAST(score, 5);
END;
$$;