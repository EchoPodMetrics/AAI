
-- 0) Ensure the anon/auth roles can see objects in the "public" schema
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- 1) Make the public discovery view invoker-safe (use caller's privileges + RLS)
ALTER VIEW public.concierge_personalities_public
  SET (security_invoker = on);

-- 2) Clean up any prior grants on the view
REVOKE ALL ON public.concierge_personalities_public FROM PUBLIC, anon, authenticated;

-- 3) Grant the two PostgREST roles that matter (for REST anon access)
GRANT SELECT ON public.concierge_personalities_public TO anon, authenticated;

-- Optional but recommended for stability:
-- Since security_invoker = on, the invoker (anon/authenticated) must be allowed to read the base table.
-- This is safe because RLS on concierge_personalities already restricts rows to is_active=true AND is_public=true.
GRANT SELECT ON public.concierge_personalities TO anon, authenticated;
