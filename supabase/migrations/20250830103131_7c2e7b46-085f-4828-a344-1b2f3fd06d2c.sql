-- Tighten RLS on matches: remove permissive INSERT access
BEGIN;

-- Ensure RLS is enabled (no-op if already enabled)
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;

-- Drop permissive insert policy allowing anyone to insert matches
DROP POLICY IF EXISTS "System can insert matches" ON public.matches;

-- (Optional future approach) If you later want client-side creation via RPC,
-- create a SECURITY DEFINER function to validate conditions and insert.
-- For now, inserts are only possible with the service role (Edge Functions),
-- which bypass RLS and is the intended secure path.

COMMIT;