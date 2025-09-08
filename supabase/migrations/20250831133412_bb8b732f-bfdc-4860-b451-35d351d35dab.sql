-- Add service_type column to user_concierge_selections table to support both concierge and personal assistant services

ALTER TABLE user_concierge_selections 
ADD COLUMN IF NOT EXISTS service_type TEXT DEFAULT 'concierge';

-- Add check constraint to ensure valid service types
ALTER TABLE user_concierge_selections 
ADD CONSTRAINT check_service_type 
CHECK (service_type IN ('concierge', 'personal_assistant'));

-- Update existing records to have 'concierge' as service_type for backward compatibility
UPDATE user_concierge_selections 
SET service_type = 'concierge' 
WHERE service_type IS NULL;

-- Create index for better performance on queries by service_type
CREATE INDEX IF NOT EXISTS idx_user_concierge_selections_service_type 
ON user_concierge_selections(service_type);

-- Create composite index for user + service type queries
CREATE INDEX IF NOT EXISTS idx_user_concierge_selections_user_service 
ON user_concierge_selections(user_id, service_type, is_active);

-- Add comment to document the column purpose
COMMENT ON COLUMN user_concierge_selections.service_type IS 'Type of service: concierge (dating/relationship) or personal_assistant (life management)';