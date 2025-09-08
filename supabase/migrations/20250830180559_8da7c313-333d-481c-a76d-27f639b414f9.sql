-- Fix extension in public schema warning by checking what extensions exist and moving them if needed
DO $$
DECLARE
    ext_record RECORD;
    move_sql TEXT;
BEGIN
    -- Check for any extensions in public schema and log them
    FOR ext_record IN 
        SELECT e.extname, n.nspname as current_schema
        FROM pg_extension e
        JOIN pg_namespace n ON e.extnamespace = n.oid 
        WHERE n.nspname = 'public'
    LOOP
        RAISE NOTICE 'Found extension % in public schema - this will be moved', ext_record.extname;
        
        -- Move common safe extensions to extensions schema
        IF ext_record.extname IN ('uuid-ossp', 'pgcrypto', 'unaccent', 'citext') THEN
            move_sql := format('ALTER EXTENSION %I SET SCHEMA extensions', ext_record.extname);
            EXECUTE move_sql;
            RAISE NOTICE 'Moved extension % to extensions schema', ext_record.extname;
        END IF;
    END LOOP;
    
    -- If no extensions found, this might be a false positive
    IF NOT FOUND THEN
        RAISE NOTICE 'No extensions found in public schema - linter warning may be false positive';
    END IF;
END$$;