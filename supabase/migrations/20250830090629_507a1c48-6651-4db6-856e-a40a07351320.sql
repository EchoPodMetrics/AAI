-- Fix security linter warnings

-- Move pg_trgm extension to extensions schema (if not already there)
DROP EXTENSION IF EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;

-- Update indexes to use the extension from extensions schema
DROP INDEX IF EXISTS idx_profiles_location;
CREATE INDEX IF NOT EXISTS idx_profiles_location ON public.profiles USING gin(location extensions.gin_trgm_ops);