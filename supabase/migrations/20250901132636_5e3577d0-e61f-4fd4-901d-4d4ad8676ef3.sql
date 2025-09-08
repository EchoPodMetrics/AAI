-- Add age_declaration as a valid verification type and add verification_data column for flexible data storage
ALTER TYPE verification_type ADD VALUE 'age_declaration';
ALTER TYPE verification_type ADD VALUE 'national_id'; 
ALTER TYPE verification_type ADD VALUE 'state_id';

-- Add verification_data column for storing flexible verification information
ALTER TABLE public.user_verifications 
ADD COLUMN IF NOT EXISTS verification_data JSONB DEFAULT '{}';

-- Create index for better performance on verification_data queries
CREATE INDEX IF NOT EXISTS idx_user_verifications_verification_data 
ON public.user_verifications USING GIN(verification_data);