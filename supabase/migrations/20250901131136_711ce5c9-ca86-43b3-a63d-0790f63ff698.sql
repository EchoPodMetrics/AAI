-- Move pg_net extension from public to extensions schema
ALTER EXTENSION pg_net SET SCHEMA extensions;