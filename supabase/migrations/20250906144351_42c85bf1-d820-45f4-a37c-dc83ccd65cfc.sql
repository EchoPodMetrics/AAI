-- Create beta testing tables and functions (fix: use text instead of citext)
create table if not exists public.beta_test_invites (
  email text primary key,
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

-- Enable RLS
alter table public.beta_test_invites enable row level security;
alter table public.beta_testers enable row level security;

-- RLS policies
create policy "Admins manage invites"
on public.beta_test_invites for all
using (public.has_role(auth.uid(),'admin'))
with check (public.has_role(auth.uid(),'admin'));

create policy "Admins manage testers"
on public.beta_testers for all
using (public.has_role(auth.uid(),'admin'))
with check (public.has_role(auth.uid(),'admin'));

-- Read-only view for current user
create or replace view public.my_tester_status as
select t.user_id, t.tier, t.granted_at, t.expires_at
from public.beta_testers t
where t.user_id = auth.uid();

grant select on public.my_tester_status to authenticated;

-- Auto-grant beta access on signup trigger
create or replace function public.grant_beta_on_signup()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if exists (select 1 from public.beta_test_invites i
             where lower(i.email) = lower(new.email)
               and (i.expires_at is null or i.expires_at > now())) then
    insert into public.beta_testers (user_id, tier)
    values (new.id, 'Premium')
    on conflict (user_id) do nothing;
  end if;
  return new;
end $$;

drop trigger if exists trg_grant_beta_on_signup on auth.users;
create trigger trg_grant_beta_on_signup
  after insert on auth.users
  for each row execute function public.grant_beta_on_signup();