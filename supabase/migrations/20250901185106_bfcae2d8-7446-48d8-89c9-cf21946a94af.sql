-- Add columns to user_verifications for shield model
ALTER TABLE user_verifications 
ADD COLUMN IF NOT EXISTS is_mandatory boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS shield_points integer DEFAULT 1;

-- Set verification requirements  
UPDATE user_verifications 
SET is_mandatory = true, shield_points = 1 
WHERE verification_type IN ('drivers_license', 'passport');

UPDATE user_verifications 
SET is_mandatory = false, shield_points = 1 
WHERE verification_type IN ('police_clearance', 'medical_std_test', 'criminal_history');

-- Create function to calculate user shield level with mandatory ID requirement
CREATE OR REPLACE FUNCTION public.calculate_user_shield_level(user_id_param uuid)
RETURNS integer
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  total_shields integer := 0;
  has_mandatory boolean := false;
BEGIN
  -- Check if user has mandatory verification (minimum 1 shield)
  SELECT EXISTS(
    SELECT 1 FROM public.user_verifications 
    WHERE user_id = user_id_param 
    AND status = 'approved' 
    AND verification_type IN ('drivers_license', 'national_id', 'passport')
  ) INTO has_mandatory;
  
  -- If no mandatory verification, return 0
  IF NOT has_mandatory THEN
    RETURN 0;
  END IF;
  
  -- Calculate total shield points from approved verifications
  SELECT COALESCE(SUM(shield_points), 0) INTO total_shields
  FROM public.user_verifications
  WHERE user_id = user_id_param 
  AND status = 'approved';
  
  -- Cap at 5 shields maximum
  RETURN LEAST(total_shields, 5);
END;
$$;

-- Table to cache shield status for quick lookups
CREATE TABLE IF NOT EXISTS public.user_shield_status (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  shield_level integer NOT NULL DEFAULT 0,
  last_calculated_at timestamptz DEFAULT now(),
  mandatory_verification_complete boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id)
);

ALTER TABLE public.user_shield_status ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist to avoid conflicts
DROP POLICY IF EXISTS "Users can view their own shield status" ON public.user_shield_status;
DROP POLICY IF EXISTS "Users can upsert their own shield status" ON public.user_shield_status;

CREATE POLICY "Users can view their own shield status"
ON public.user_shield_status
FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own shield status"
ON public.user_shield_status
FOR ALL
USING (auth.uid() = user_id)
WITH CHECK (auth.uid() = user_id);