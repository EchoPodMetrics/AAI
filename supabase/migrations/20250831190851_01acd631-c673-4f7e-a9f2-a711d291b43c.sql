-- Create extensions schema if it doesn't exist
CREATE SCHEMA IF NOT EXISTS extensions;

-- Move any extensions from public schema to extensions schema
-- Check what extensions are in public first
DO $$
DECLARE
    ext_record RECORD;
BEGIN
    FOR ext_record IN 
        SELECT extname 
        FROM pg_extension 
        JOIN pg_namespace ON pg_extension.extnamespace = pg_namespace.oid 
        WHERE nspname = 'public'
    LOOP
        EXECUTE format('ALTER EXTENSION %I SET SCHEMA extensions', ext_record.extname);
    END LOOP;
END $$;