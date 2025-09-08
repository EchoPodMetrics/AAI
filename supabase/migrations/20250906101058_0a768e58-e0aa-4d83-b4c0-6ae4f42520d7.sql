
-- =========================================================
-- AmorifyAI Security Hardening (idempotent, safe to re-run)
-- =========================================================

-- 0) Prereqs: roles helper (only if not already present)
do $$
begin
  if not exists (select 1 from pg_type where typname = 'app_role') then
    create type public.app_role as enum ('admin','moderator','user');
  end if;

  if not exists (
    select 1 from information_schema.tables 
    where table_schema='public' and table_name='user_roles'
  ) then
    create table public.user_roles (
      id uuid primary key default gen_random_uuid(),
      user_id uuid not null references auth.users(id) on delete cascade,
      role public.app_role not null,
      created_at timestamptz not null default now(),
      unique (user_id, role)
    );
    alter table public.user_roles enable row level security;
  end if;
end$$;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id and role = _role
  );
$$;

-- =========================================================
-- 1) Public profiles: replace SECURITY DEFINER view
--    If a conflicting TABLE exists, back it up first.
-- =========================================================

-- If table exists with same name, rename to backup (preserve any data)
do $$
begin
  if exists (
    select 1 from information_schema.tables
    where table_schema='public' and table_name='public_profiles'
  ) then
    execute format('alter table public.public_profiles rename to public_profiles_backup_%s', to_char(now(), 'YYYYMMDDHH24MISS'));
  end if;
end$$;

-- Drop view if exists (idempotent)
drop view if exists public.public_profiles;

-- Recreate as a plain view that relies on profiles' RLS
create view public.public_profiles as
select
  user_id,
  cloaked_name,
  age,
  location,
  profession,
  interests,
  profile_completion_score
from public.profiles
where profile_completion_score > 30;

grant select on public.public_profiles to authenticated;

-- Tighten profiles SELECT: owner-only on the table itself.
do $$
begin
  if exists (
    select 1 from pg_policies 
    where schemaname='public' and tablename='profiles'
      and policyname='Authenticated users can view profiles'
  ) then
    drop policy "Authenticated users can view profiles" on public.profiles;
  end if;

  if not exists (
    select 1 from pg_policies 
    where schemaname='public' and tablename='profiles'
      and policyname='Users can view their own profile only'
  ) then
    create policy "Users can view their own profile only"
    on public.profiles
    for select
    using (auth.uid() = user_id);
  end if;
end$$;

-- =========================================================
-- 2) Internal/strategy tables: admin-only RLS
-- =========================================================
create or replace function public._ensure_admin_only(_table regclass, _policy text)
returns void language plpgsql as $$
begin
  if exists (select 1 from pg_policies 
             where tablename = split_part(_table::text,'.',2)
               and schemaname = split_part(_table::text,'.',1)
               and policyname = _policy) then
    execute format('drop policy %I on %s', _policy, _table);
  end if;

  execute format(
    'create policy %I on %s for all using (public.has_role(auth.uid(), ''admin''))',
    _policy, _table
  );
end$$;

select public._ensure_admin_only('public.launch_metrics',            'Admin only access to launch metrics');
select public._ensure_admin_only('public.flow_validation_results',   'Admin only access to flow validation');
select public._ensure_admin_only('public.soft_launch_metrics',       'Admin only access to soft launch metrics');
select public._ensure_admin_only('public.launch_phases',             'Admin only access to launch phases');
select public._ensure_admin_only('public.system_integrations_health','Admin only access to system integrations health');

-- =========================================================
-- 3) Functions: pin search_path = public
-- =========================================================

-- get_or_create_conversation(user1_id uuid, user2_id uuid) -> uuid
do $$
begin
  if exists (select 1
             from pg_proc p
             join pg_namespace n on n.oid=p.pronamespace
             where n.nspname='public'
               and p.proname='get_or_create_conversation'
               and pg_get_function_identity_arguments(p.oid)='user1_id uuid, user2_id uuid') then
    create or replace function public.get_or_create_conversation(user1_id uuid, user2_id uuid)
    returns uuid
    language plpgsql
    security definer
    set search_path = public
    as $fn$
    declare conv_id uuid;
    begin
      if auth.uid() is null then
        raise exception 'Authentication required';
      end if;
      if auth.uid() <> user1_id and auth.uid() <> user2_id then
        raise exception 'Access denied: not a conversation participant';
      end if;

      select id into conv_id
      from public.conversations
      where (participant_1_id = user1_id and participant_2_id = user2_id)
         or (participant_1_id = user2_id and participant_2_id = user1_id)
      limit 1;

      if conv_id is null then
        insert into public.conversations (participant_1_id, participant_2_id)
        values (least(user1_id, user2_id), greatest(user1_id, user2_id))
        returning id into conv_id;
      end if;

      return conv_id;
    end
    $fn$;
  end if;
end$$;

-- track_concierge_usage(target_user_id uuid, tier_name text, request_cost numeric default 0)
do $$
begin
  if exists (select 1
             from pg_proc p
             join pg_namespace n on n.oid=p.pronamespace
             where n.nspname='public'
               and p.proname='track_concierge_usage'
               and pg_get_function_identity_arguments(p.oid) like 'target_user_id uuid, tier_name text%') then
    create or replace function public.track_concierge_usage(
      target_user_id uuid, tier_name text, request_cost numeric default 0.00
    )
    returns boolean
    language plpgsql
    security definer
    set search_path = public
    as $fn$
    declare
      daily_limit int := 50;
      current_usage int := 0;
    begin
      if auth.uid() is null then
        raise exception 'Authentication required';
      end if;
      if auth.uid() <> target_user_id then
        raise exception 'Access denied: can only track own usage';
      end if;

      case tier_name
        when 'Essential Concierge' then daily_limit := 20;
        when 'Premium Concierge'   then daily_limit := 100;
        when 'Elite Concierge'     then daily_limit := 300;
        when 'Platinum Concierge'  then daily_limit := 1000;
        else daily_limit := 5;
      end case;

      select count(*) into current_usage
      from public.concierge_activity_log
      where user_id = target_user_id
        and created_at >= current_date
        and created_at < current_date + interval '1 day';

      if current_usage >= daily_limit then
        return false;
      end if;

      insert into public.concierge_activity_log (
        user_id, activity_type, description, metadata
      ) values (
        target_user_id, 'usage_tracking', 'Concierge usage tracked',
        jsonb_build_object(
          'tier', tier_name,
          'daily_usage', current_usage + 1,
          'daily_limit', daily_limit,
          'request_cost', request_cost
        )
      );

      return true;
    end
    $fn$;
  end if;
end$$;

-- =========================================================
-- 4) Pricing exposure: public can read ONLY active plans
-- =========================================================
do $$
begin
  if exists (select 1 from pg_policies 
             where schemaname='public' and tablename='subscription_plans'
               and policyname='Anyone can view active subscription plans') then
    drop policy "Anyone can view active subscription plans" on public.subscription_plans;
  end if;

  create policy "Anyone can view active subscription plans"
  on public.subscription_plans
  for select
  to public
  using (is_active = true);
end$$;

-- =========================================================
-- 5) Personalities exposure: discovery-only to public
-- =========================================================
alter table if exists public.concierge_personalities
  add column if not exists is_public boolean not null default true;

-- Ensure RLS is enabled so the policy is enforced
alter table if exists public.concierge_personalities enable row level security;

do $$
begin
  if exists (select 1 from pg_policies 
             where schemaname='public' and tablename='concierge_personalities'
               and policyname='Public can view personalities') then
    drop policy "Public can view personalities" on public.concierge_personalities;
  end if;

  if exists (select 1 from pg_policies 
             where schemaname='public' and tablename='concierge_personalities'
               and policyname='Public discovery view') then
    drop policy "Public discovery view" on public.concierge_personalities;
  end if;

  create policy "Public discovery view"
  on public.concierge_personalities
  for select
  to public
  using (is_active = true and is_public = true);
end$$;

-- =========================================================
-- Done.
-- =========================================================
