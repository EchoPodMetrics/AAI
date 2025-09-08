-- Enhanced verification system with shield-based security levels
-- Update user_verifications table to support mandatory/optional verifications and shield system
ALTER TABLE user_verifications 
ADD COLUMN IF NOT EXISTS is_mandatory boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS shield_points integer DEFAULT 1,
ADD COLUMN IF NOT EXISTS verification_level integer DEFAULT 0;

-- Update verification types to set mandatory and shield points
UPDATE user_verifications 
SET is_mandatory = true, shield_points = 1 
WHERE verification_type IN ('drivers_license', 'national_id', 'passport');

UPDATE user_verifications 
SET is_mandatory = false, shield_points = 1 
WHERE verification_type IN ('police_clearance', 'medical_std_test', 'criminal_history');

-- Create function to calculate user shield level
CREATE OR REPLACE FUNCTION calculate_user_shield_level(user_id_param uuid)
RETURNS integer
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  total_shields integer := 0;
  has_mandatory boolean := false;
BEGIN
  -- Check if user has mandatory verification (minimum 1 shield)
  SELECT EXISTS(
    SELECT 1 FROM user_verifications 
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
  FROM user_verifications
  WHERE user_id = user_id_param 
  AND status = 'approved';
  
  -- Cap at 5 shields maximum
  RETURN LEAST(total_shields, 5);
END;
$$;

-- Create shield verification status table for secure display
CREATE TABLE IF NOT EXISTS user_shield_status (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  shield_level integer NOT NULL DEFAULT 0,
  last_calculated_at timestamp with time zone DEFAULT now(),
  is_eligible boolean DEFAULT false,
  mandatory_verification_complete boolean DEFAULT false,
  created_at timestamp with time zone DEFAULT now(),
  updated_at timestamp with time zone DEFAULT now(),
  UNIQUE(user_id)
);

-- Enable RLS on shield status table
ALTER TABLE user_shield_status ENABLE ROW LEVEL SECURITY;

-- RLS policies for shield status
CREATE POLICY "Users can view their own shield status"
ON user_shield_status FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own shield status"
ON user_shield_status FOR UPDATE
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own shield status"
ON user_shield_status FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Function to update user shield status
CREATE OR REPLACE FUNCTION update_user_shield_status(target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  calculated_level integer;
  has_mandatory boolean;
BEGIN
  -- Calculate shield level
  calculated_level := calculate_user_shield_level(target_user_id);
  
  -- Check mandatory verification status
  SELECT EXISTS(
    SELECT 1 FROM user_verifications 
    WHERE user_id = target_user_id 
    AND status = 'approved' 
    AND verification_type IN ('drivers_license', 'national_id', 'passport')
  ) INTO has_mandatory;
  
  -- Upsert shield status
  INSERT INTO user_shield_status (
    user_id, 
    shield_level, 
    is_eligible, 
    mandatory_verification_complete,
    last_calculated_at
  ) VALUES (
    target_user_id,
    calculated_level,
    calculated_level >= 1,
    has_mandatory,
    now()
  )
  ON CONFLICT (user_id) DO UPDATE SET
    shield_level = EXCLUDED.shield_level,
    is_eligible = EXCLUDED.is_eligible,
    mandatory_verification_complete = EXCLUDED.mandatory_verification_complete,
    last_calculated_at = now(),
    updated_at = now();
END;
$$;

-- Trigger to update shield status when verifications change
CREATE OR REPLACE FUNCTION handle_verification_status_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  -- Update shield status for the user
  PERFORM update_user_shield_status(NEW.user_id);
  RETURN NEW;
END;
$$;

-- Create trigger for verification status updates
DROP TRIGGER IF EXISTS verification_shield_update ON user_verifications;
CREATE TRIGGER verification_shield_update
  AFTER INSERT OR UPDATE ON user_verifications
  FOR EACH ROW
  EXECUTE FUNCTION handle_verification_status_change();

-- Add verification requirements table
CREATE TABLE IF NOT EXISTS verification_requirements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  verification_type text NOT NULL,
  display_name text NOT NULL,
  description text NOT NULL,
  is_mandatory boolean DEFAULT false,
  shield_points integer DEFAULT 1,
  sort_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamp with time zone DEFAULT now()
);

-- Insert verification requirements
INSERT INTO verification_requirements (verification_type, display_name, description, is_mandatory, shield_points, sort_order) VALUES
('drivers_license', 'Driver''s License', 'Government-issued photo identification required for age verification', true, 1, 1),
('passport', 'Passport', 'International travel document verification (alternative to driver''s license)', true, 1, 2),
('police_clearance', 'Police Clearance', 'Criminal background check certificate for enhanced safety', false, 1, 3),
('criminal_history', 'Criminal History Check', 'Comprehensive criminal background screening', false, 1, 4),
('medical_std_test', 'STD Medical Certificate', 'Recent medical screening results within 6 months', false, 1, 5)
ON CONFLICT DO NOTHING;

-- Enable RLS on requirements table
ALTER TABLE verification_requirements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active verification requirements"
ON verification_requirements FOR SELECT
USING (is_active = true);