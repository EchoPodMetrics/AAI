-- Fix beta tester functionality (simpler approach)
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

-- Seed beta tester invite
INSERT INTO public.beta_test_invites (email, note)
VALUES ('kathyannepope@gmail.com', 'Owner UAT cohort')
ON CONFLICT (lower(email)) DO NOTHING;