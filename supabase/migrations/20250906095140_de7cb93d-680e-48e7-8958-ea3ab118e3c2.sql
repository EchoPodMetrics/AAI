
-- 1) Recreate public.public_profiles as a regular view (no SECURITY DEFINER)
DROP VIEW IF EXISTS public.public_profiles CASCADE;

CREATE VIEW public.public_profiles AS
SELECT 
  p.user_id,
  CASE
    WHEN (p.display_name IS NULL OR length(p.display_name) = 0) THEN NULL::text
    WHEN length(p.display_name) = 1 THEN p.display_name
    ELSE left(p.display_name, 1) || repeat('*'::text, GREATEST(length(p.display_name) - 1, 0))
  END AS cloaked_name,
  CASE
    WHEN p.age IS NULL THEN NULL::text
    WHEN p.age < 21 THEN '18-20'::text
    WHEN p.age BETWEEN 21 AND 24 THEN '21-24'::text
    WHEN p.age BETWEEN 25 AND 29 THEN '25-29'::text
    WHEN p.age BETWEEN 30 AND 34 THEN '30-34'::text
    WHEN p.age BETWEEN 35 AND 39 THEN '35-39'::text
    WHEN p.age BETWEEN 40 AND 49 THEN '40-49'::text
    WHEN p.age BETWEEN 50 AND 59 THEN '50-59'::text
    ELSE '60+'::text
  END AS age_range,
  left(coalesce(p.bio, ''), 160) AS bio_snippet,
  p.location,
  p.profession,
  p.interests,
  p.profile_completion_score
FROM public.profiles p
WHERE p.profile_completion_score > 30;

GRANT SELECT ON public.public_profiles TO authenticated;

-- 3) Remove any residual “Public access” policies on internal strategy tables
DROP POLICY IF EXISTS "Public access" ON public.launch_metrics;
DROP POLICY IF EXISTS "Public access" ON public.flow_validation_results;
DROP POLICY IF EXISTS "Public access" ON public.soft_launch_metrics;
DROP POLICY IF EXISTS "Public access" ON public.system_integrations_health;

-- 6) Restrict subscription_plans public access to active rows only
DROP POLICY IF EXISTS "Anyone can view active subscription plans" ON public.subscription_plans;

CREATE POLICY "Anyone can view active subscription plans"
ON public.subscription_plans
FOR SELECT
TO public
USING (is_active = true);

-- 7) Restrict concierge_personalities exposure to discovery-only via a public view

-- 7.1 Add is_public flag if missing and default current rows to true
ALTER TABLE public.concierge_personalities
  ADD COLUMN IF NOT EXISTS is_public boolean DEFAULT true;

UPDATE public.concierge_personalities
SET is_public = COALESCE(is_public, true);

-- 7.2 Revoke direct base-table read for anon/authenticated (we will expose a safe view instead)
REVOKE SELECT ON public.concierge_personalities FROM anon, authenticated;

-- 7.3 Remove any public table-level view policy (we’ll use the view below)
DROP POLICY IF EXISTS "Anyone can view active personalities" ON public.concierge_personalities;

-- 7.4 Create a public discovery view with safe columns only
DROP VIEW IF EXISTS public.concierge_personalities_public;

CREATE VIEW public.concierge_personalities_public AS
SELECT 
  id,
  name,
  description,
  price,
  avatar_url,
  service_type,
  is_active,
  is_public
FROM public.concierge_personalities
WHERE is_active = true
  AND is_public = true;

GRANT SELECT ON public.concierge_personalities_public TO anon, authenticated;
