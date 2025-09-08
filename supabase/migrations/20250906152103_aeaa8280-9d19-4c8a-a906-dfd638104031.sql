
-- 1) Tables (aligned with current app code)
create table if not exists public.beta_test_invites (
  email text not null,
  invited_by uuid,
  note text,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.beta_testers (
  user_id uuid primary key,
  tier text not null default 'Premium',
  granted_at timestamptz not null default now(),
  expires_at timestamptz
);

-- Make email lookups fast and avoid duplicates by case
create unique index if not exists beta_test_invites_email_lower_key
  on public.beta_test_invites (lower(email));

-- 2) Enable RLS (keeps existing policies intact if present)
alter table public.beta_test_invites enable row level security;
alter table public.beta_testers enable row level security;

-- 3) Admin-only management policies (created only if missing)
do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname='public' and tablename='beta_test_invites' and policyname='Admins manage invites'
  ) then
    create policy "Admins manage invites"
      on public.beta_test_invites
      for all
      using (public.has_role(auth.uid(),'admin'))
      with check (public.has_role(auth.uid(),'admin'));
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname='public' and tablename='beta_testers' and policyname='Admins manage testers'
  ) then
    create policy "Admins manage testers"
      on public.beta_testers
      for all
      using (public.has_role(auth.uid(),'admin'))
      with check (public.has_role(auth.uid(),'admin'));
  end if;
end$$;

-- 4) View for current user's tester status (read-only)
create or replace view public.my_tester_status as
select t.user_id, t.tier, t.granted_at, t.expires_at
from public.beta_testers t
where t.user_id = auth.uid();

-- Ensure view executes as invoker for RLS correctness (PG15+)
alter view public.my_tester_status set (security_invoker = on);
grant select on public.my_tester_status to authenticated;

-- 5) Trigger: auto-grant Premium to invited emails on signup
create or replace function public.grant_beta_on_signup()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (
    select 1 from public.beta_test_invites i
    where lower(i.email) = lower(new.email)
      and (i.expires_at is null or i.expires_at > now())
  ) then
    insert into public.beta_testers (user_id, tier, expires_at)
    values (new.id, 'Premium', null)
    on conflict (user_id) do update
      set tier = excluded.tier,
          granted_at = now(),
          expires_at = excluded.expires_at;
  end if;
  return new;
end
$$;

drop trigger if exists trg_grant_beta_on_signup on auth.users;
create trigger trg_grant_beta_on_signup
after insert on auth.users
for each row execute function public.grant_beta_on_signup();

-- 6) Seed Initial Beta Testers (idempotent; replace with real emails when ready)
with seeds(email) as (
  values
    ('tester1@example.com'),
    ('tester2@example.com'),
    ('tester3@example.com'),
    ('tester4@example.com'),
    ('tester5@example.com')
)
insert into public.beta_test_invites (email, note)
select s.email, 'Seeded for UAT'
from seeds s
where not exists (
  select 1 from public.beta_test_invites i
  where lower(i.email) = lower(s.email)
);
