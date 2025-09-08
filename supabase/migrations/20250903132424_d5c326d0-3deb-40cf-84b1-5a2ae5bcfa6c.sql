-- Only create the missing table structure that doesn't exist yet

-- Check if user_concierge_selections needs the missing columns
-- Add service_type column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'user_concierge_selections' 
                   AND column_name = 'service_type') THEN
        ALTER TABLE public.user_concierge_selections 
        ADD COLUMN service_type TEXT CHECK (service_type IN ('concierge', 'personal_assistant', 'dating_coach'));
    END IF;
END $$;

-- Add custom_name column if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                   WHERE table_name = 'user_concierge_selections' 
                   AND column_name = 'custom_name') THEN
        ALTER TABLE public.user_concierge_selections 
        ADD COLUMN custom_name TEXT;
    END IF;
END $$;

-- Add unique constraint if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE table_name = 'user_concierge_selections' 
                   AND constraint_name = 'user_concierge_selections_user_id_personality_id_service_type_key') THEN
        ALTER TABLE public.user_concierge_selections 
        ADD CONSTRAINT user_concierge_selections_user_id_personality_id_service_type_key 
        UNIQUE(user_id, personality_id, service_type);
    END IF;
EXCEPTION WHEN others THEN
    -- Ignore if constraint already exists with different name
    NULL;
END $$;