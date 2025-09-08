-- Beta tester functionality (idempotent)
CREATE TABLE IF NOT EXISTS public.beta_test_invites (
  email text NOT NULL,
  invited_by uuid,
  note text,
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS beta_test_invites_email_lower_key
  ON public.beta_test_invites (lower(email));

CREATE TABLE IF NOT EXISTS public.beta_testers (
  user_id uuid PRIMARY KEY,
  tier text NOT NULL DEFAULT 'Premium',
  granted_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz
);

-- Enable RLS
ALTER TABLE public.beta_test_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.beta_testers ENABLE ROW LEVEL SECURITY;

-- Create policies if they don't exist
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='beta_test_invites' AND policyname='Admins manage invites') THEN
    CREATE POLICY "Admins manage invites" ON public.beta_test_invites FOR ALL
      USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='beta_testers' AND policyname='Admins manage testers') THEN
    CREATE POLICY "Admins manage testers" ON public.beta_testers FOR ALL
      USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
  END IF;
END$$;

-- Create view for user's tester status
CREATE OR REPLACE VIEW public.my_tester_status
WITH (security_invoker=on) AS
SELECT user_id, tier, granted_at, expires_at
FROM public.beta_testers
WHERE user_id = auth.uid();

GRANT SELECT ON public.my_tester_status TO authenticated;

-- Update the grant_beta_on_signup function
CREATE OR REPLACE FUNCTION public.grant_beta_on_signup()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.beta_test_invites i
    WHERE lower(i.email) = lower(new.email)
      AND (i.expires_at IS NULL OR i.expires_at > now())
  ) THEN
    INSERT INTO public.beta_testers (user_id, tier, expires_at)
    VALUES (new.id, 'Premium', null)
    ON CONFLICT (user_id) DO UPDATE
      SET tier = excluded.tier,
          granted_at = now(),
          expires_at = excluded.expires_at;
  END IF;
  RETURN new;
END$$;

-- Create trigger if it doesn't exist
DROP TRIGGER IF EXISTS trg_grant_beta_on_signup ON auth.users;
CREATE TRIGGER trg_grant_beta_on_signup
  AFTER INSERT ON auth.users 
  FOR EACH ROW EXECUTE FUNCTION public.grant_beta_on_signup();

-- Seed beta tester invite
INSERT INTO public.beta_test_invites (email, note)
VALUES ('kathyannepope@gmail.com', 'Owner UAT cohort')
ON CONFLICT (lower(email)) DO NOTHING;

-- Ensure personas are public
CREATE OR REPLACE VIEW public.concierge_personalities_public
WITH (security_invoker=on) AS
SELECT 
  id,
  name,
  description,
  avatar_url,
  avatar_emoji,
  voice_id,
  voice_sample_url,
  service_type,
  is_public,
  is_active,
  price
FROM public.concierge_personalities
WHERE is_active = true AND is_public = true;

GRANT SELECT ON public.concierge_personalities_public TO anon, authenticated;