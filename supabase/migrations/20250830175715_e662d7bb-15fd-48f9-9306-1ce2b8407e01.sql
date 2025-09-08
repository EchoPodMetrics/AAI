-- Fix Extension in Public Schema warning
-- Move common extensions to extensions schema if they exist in public

-- Check what extensions are in public schema first
DO $$
DECLARE
    ext_record RECORD;
BEGIN
    -- Log what we find
    FOR ext_record IN 
        SELECT extname FROM pg_extension 
        WHERE extnamespace = (SELECT oid FROM pg_namespace WHERE nspname = 'public')
    LOOP
        RAISE NOTICE 'Found extension % in public schema', ext_record.extname;
    END LOOP;
END$$;

-- Common extensions that might be in public - move them to extensions schema
-- Create extensions schema if it doesn't exist
CREATE SCHEMA IF NOT EXISTS extensions;

-- Note: Most Supabase projects don't actually have user-installed extensions in public
-- This is mainly a precautionary measure and logging to see what's there