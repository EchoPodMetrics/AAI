-- Fix security linter warnings - proper order

-- Drop the dependent index first
DROP INDEX IF EXISTS idx_profiles_location;

-- Drop and recreate pg_trgm extension in extensions schema
DROP EXTENSION IF EXISTS pg_trgm CASCADE;
CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;

-- Recreate the index using the extension from extensions schema
CREATE INDEX IF NOT EXISTS idx_profiles_location ON public.profiles USING gin(location extensions.gin_trgm_ops);