-- Add new verification types to the enum
ALTER TYPE verification_type ADD VALUE IF NOT EXISTS 'police_clearance';
ALTER TYPE verification_type ADD VALUE IF NOT EXISTS 'criminal_history';  
ALTER TYPE verification_type ADD VALUE IF NOT EXISTS 'national_id';