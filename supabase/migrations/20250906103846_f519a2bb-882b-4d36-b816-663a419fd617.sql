
-- AmorifyAI Security Hardening — Phase 1 + DB bases for Phase 2/4
-- Safe to re-run; uses IF EXISTS / IF NOT EXISTS guards

-- =========================================================
-- 0) Ensure roles helper exists and is pinned to public
-- =========================================================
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
      user_id uuid not null, -- do not FK to auth.users per Supabase best practice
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
-- 1) Views: restrict access and remove definer behavior via security_invoker
-- =========================================================
-- public_profiles should be authenticated-only discovery; rely on profiles’ RLS for table access
drop view if exists public.public_profiles;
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

-- Ensure view runs as invoker and not as owner
alter view public.public_profiles set (security_invoker = on);

-- Lock down grants (no PUBLIC)
revoke all on public.public_profiles from public;
grant select on public.public_profiles to authenticated;

-- If concierge_personalities_public view exists, enforce security_invoker and lock down grants
do $$
begin
  if exists (select 1 from information_schema.views
             where table_schema='public' and table_name='concierge_personalities_public') then
    alter view public.concierge_personalities_public set (security_invoker = on);
    revoke all on public.concierge_personalities_public from public;
    grant select on public.concierge_personalities_public to authenticated;
  end if;
end$$;

-- =========================================================
-- 2) Tighten profiles RLS to owner-only on the table (discovery via view above)
-- =========================================================
do $$
begin
  -- enable RLS
  if exists (select 1 from information_schema.tables
             where table_schema='public' and table_name='profiles') then
    execute 'alter table public.profiles enable row level security';
  end if;

  -- drop any broad select policy
  if exists (
    select 1 from pg_policies
    where schemaname='public' and tablename='profiles'
      and policyname='Authenticated users can view profiles'
  ) then
    drop policy "Authenticated users can view profiles" on public.profiles;
  end if;

  -- owner-only select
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
-- 3) Sensitive tables: enforce or repair RLS policies
-- =========================================================

-- conversations: participants-only
do $$
begin
  if exists (select 1 from information_schema.tables
             where table_schema='public' and table_name='conversations') then
    execute 'alter table public.conversations enable row level security';

    if not exists (select 1 from pg_policies
                   where schemaname='public' and tablename='conversations'
                     and policyname='Participants can view conversations') then
      create policy "Participants can view conversations"
      on public.conversations
      for select
      using (participant_1_id = auth.uid() or participant_2_id = auth.uid());
    end if;

    if not exists (select 1 from pg_policies
                   where schemaname='public' and tablename='conversations'
                     and policyname='Participants can create conversations') then
      create policy "Participants can create conversations"
      on public.conversations
      for insert
      with check (participant_1_id = auth.uid() or participant_2_id = auth.uid());
    end if;

    -- No UPDATE/DELETE for end users (service role/functions only)
  end if;
end$$;

-- messages: only participants; insert restricted to sender
do $$
begin
  if exists (select 1 from information_schema.tables
             where table_schema='public' and table_name='messages') then
    execute 'alter table public.messages enable row level security';

    if not exists (select 1 from pg_policies
                   where schemaname='public' and tablename='messages'
                     and policyname='Participants can view messages') then
      create policy "Participants can view messages"
      on public.messages
      for select
      using (
        exists (
          select 1 from public.conversations c
          where c.id = messages.conversation_id
            and (c.participant_1_id = auth.uid() or c.participant_2_id = auth.uid())
        )
      );
    end if;

    if not exists (select 1 from pg_policies
                   where schemaname='public' and tablename='messages'
                     and policyname='Sender can insert messages') then
      create policy "Sender can insert messages"
      on public.messages
      for insert
      with check (
        sender_id = auth.uid()
        and exists (
          select 1 from public.conversations c
          where c.id = messages.conversation_id
            and (c.participant_1_id = auth.uid() or c.participant_2_id = auth.uid())
        )
      );
    end if;

    -- No UPDATE/DELETE for end users
  end if;
end$$;

-- concierge_request_charges (payments): owner read-only; writes via service role only
do $$
begin
  if exists (select 1 from information_schema.tables
             where table_schema='public' and table_name='concierge_request_charges') then
    execute 'alter table public.concierge_request_charges enable row level security';

    -- Owner can view own charges
    if not exists (select 1 from pg_policies
                   where schemaname='public' and tablename='concierge_request_charges'
                     and policyname='Owner can view their charges') then
      create policy "Owner can view their charges"
      on public.concierge_request_charges
      for select
      using (auth.uid() = user_id);
    end if;

    -- No insert/update/delete policies for end users; service role bypasses RLS
  end if;
end$$;

-- user_biometric_credentials: owner read-only; writes via service role function
do $$
begin
  if exists (select 1 from information_schema.tables
             where table_schema='public' and table_name='user_biometric_credentials') then
    execute 'alter table public.user_biometric_credentials enable row level security';

    if not exists (select 1 from pg_policies
                   where schemaname='public' and tablename='user_biometric_credentials'
                     and policyname='Owner can view their biometric credentials') then
      create policy "Owner can view their biometric credentials"
      on public.user_biometric_credentials
      for select
      using (auth.uid() = user_id);
    end if;

    -- No insert/update/delete for end users; service role bypasses RLS
  end if;
end$$;

-- subscribers (if present): owner read-only; writes via service role only
do $$
begin
  if exists (select 1 from information_schema.tables
             where table_schema='public' and table_name='subscribers') then
    execute 'alter table public.subscribers enable row level security';

    if not exists (select 1 from pg_policies
                   where schemaname='public' and tablename='subscribers'
                     and policyname='Owner can view subscriber record') then
      create policy "Owner can view subscriber record"
      on public.subscribers
      for select
      using (auth.uid() = user_id);
    end if;
  end if;
end$$;

-- =========================================================
-- 4) Discovery exposure policies
-- =========================================================

-- Only active subscription plans are public
do $$
begin
  if exists (
    select 1 from pg_policies
    where schemaname='public' and tablename='subscription_plans'
      and policyname='Anyone can view active subscription plans'
  ) then
    drop policy "Anyone can view active subscription plans" on public.subscription_plans;
  end if;

  create policy "Anyone can view active subscription plans"
  on public.subscription_plans
  for select
  to public
  using (is_active = true);
end$$;

-- Personalities: ensure is_public and restrict discovery to public only when active & public
alter table if exists public.concierge_personalities
  add column if not exists is_public boolean not null default true;

do $$
begin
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
-- 5) Pin search_path for commonly-used SECURITY DEFINER functions
-- =========================================================

-- get_pending_concierge_charges() authenticated scope
do $$
begin
  if exists (select 1
             from pg_proc p
             join pg_namespace n on n.oid=p.pronamespace
             where n.nspname='public'
               and p.proname='get_pending_concierge_charges'
               and pg_get_function_identity_arguments(p.oid)='p_start date, p_end date') then
    create or replace function public.get_pending_concierge_charges(p_start date default current_date, p_end date default current_date)
    returns table(id uuid, charge_amount numeric, payment_status text, charged_at timestamptz)
    language plpgsql
    security definer
    set search_path = public
    as $fn$
    begin
      if auth.uid() is null then
        raise exception 'Authentication required';
      end if;

      return query
      select 
        crc.id,
        crc.amount as charge_amount,
        crc.payment_status,
        crc.charged_at
      from public.concierge_request_charges crc
      where crc.user_id = auth.uid()
        and crc.payment_status = 'pending'
        and crc.charged_at::date between p_start and p_end
      order by crc.charged_at desc;
    end
    $fn$;
  end if;
end$$;

-- get_user_social_token_status(user_uuid)
do $$
begin
  if exists (select 1
             from pg_proc p
             join pg_namespace n on n.oid=p.pronamespace
             where n.nspname='public'
               and p.proname='get_user_social_token_status') then
    create or replace function public.get_user_social_token_status(user_uuid uuid)
    returns table(platform text, status text, has_access_token boolean)
    language plpgsql
    security definer
    set search_path = public
    as $fn$
    begin
      return query
      select usc.platform, usc.status, (usc.connection_data is not null) as has_access_token
      from public.user_social_connections usc
      where usc.user_id = user_uuid;
    end
    $fn$;
  end if;
end$$;

-- change_personality_with_charging(...)
do $$
begin
  if exists (select 1
             from pg_proc p
             join pg_namespace n on n.oid=p.pronamespace
             where n.nspname='public'
               and p.proname='change_personality_with_charging') then
    create or replace function public.change_personality_with_charging(
      p_personality_id uuid, p_service_type text, p_custom_name text default null::text
    )
    returns jsonb
    language plpgsql
    security definer
    set search_path = public
    as $fn$
    declare
      current_user_id uuid;
      existing_selection_count integer;
      charge_amount decimal := 1.00;
      is_first_change boolean := false;
      result jsonb;
    begin
      current_user_id := auth.uid();
      if current_user_id is null then
        return jsonb_build_object('success', false, 'error', 'Authentication required');
      end if;

      if not exists (
        select 1 from public.concierge_personalities
        where id = p_personality_id and is_active = true
      ) then
        return jsonb_build_object('success', false, 'error', 'Personality not found or inactive');
      end if;

      select count(*) into existing_selection_count
      from public.user_personality_changes
      where user_id = current_user_id;

      if existing_selection_count = 0 then
        is_first_change := true;
        charge_amount := 0.00;
      end if;

      if not is_first_change then
        insert into public.concierge_request_charges (
          user_id, personality_id, request_type, request_details, amount, payment_status
        ) values (
          current_user_id, p_personality_id, 'personality_change',
          jsonb_build_object('service_type', p_service_type, 'custom_name', p_custom_name),
          charge_amount, 'completed'
        );
      end if;

      update public.user_concierge_selections
      set is_active = false, updated_at = now()
      where user_id = current_user_id;

      insert into public.user_concierge_selections (
        user_id, personality_id, is_active, payment_method, price_paid
      ) values (
        current_user_id, p_personality_id, true,
        case when is_first_change then 'free_first_change' else 'pay_as_you_go' end,
        (charge_amount * 100)::integer
      );

      insert into public.user_personality_changes (
        user_id, personality_type, cost_cents, change_type
      ) values (
        current_user_id, p_service_type, (charge_amount * 100)::integer,
        case when is_first_change then 'first_selection' else 'change' end
      );

      result := jsonb_build_object(
        'success', true,
        'charge_amount', charge_amount,
        'is_first_change', is_first_change,
        'selection_count', existing_selection_count + 1,
        'message', case 
          when is_first_change then 'First personality selection is free!'
          else 'Personality changed successfully. $1.00 charged.'
        end
      );

      return result;
    end
    $fn$;
  end if;
end$$;

-- update_conversation_timestamp()
do $$
begin
  if exists (select 1
             from pg_proc p
             join pg_namespace n on n.oid=p.pronamespace
             where n.nspname='public'
               and p.proname='update_conversation_timestamp') then
    create or replace function public.update_conversation_timestamp()
    returns trigger
    language plpgsql
    security definer
    set search_path = public
    as $fn$
    begin
      update public.conversations 
      set last_message_at = new.created_at,
          updated_at = new.created_at
      where id = new.conversation_id;
      return new;
    end
    $fn$;
  end if;
end$$;

-- update_match_timestamp()
do $$
begin
  if exists (select 1
             from pg_proc p
             join pg_namespace n on n.oid=p.pronamespace
             where n.nspname='public'
               and p.proname='update_match_timestamp') then
    create or replace function public.update_match_timestamp()
    returns trigger
    language plpgsql
    security definer
    set search_path = public
    as $fn$
    begin
      new.updated_at = now();
      return new;
    end
    $fn$;
  end if;
end$$;

-- update_updated_at_column()
do $$
begin
  if exists (select 1
             from pg_proc p
             join pg_namespace n on n.oid=p.pronamespace
             where n.nspname='public'
               and p.proname='update_updated_at_column') then
    create or replace function public.update_updated_at_column()
    returns trigger
    language plpgsql
    security definer
    set search_path = public
    as $fn$
    begin
      new.updated_at = now();
      return new;
    end
    $fn$;
  end if;
end$$;

-- touch_updated_at()
do $$
begin
  if exists (select 1
             from pg_proc p
             join pg_namespace n on n.oid=p.pronamespace
             where n.nspname='public'
               and p.proname='touch_updated_at') then
    create or replace function public.touch_updated_at()
    returns trigger
    language plpgsql
    set search_path = public
    as $fn$
    begin
      new.updated_at := now();
      return new;
    end
    $fn$;
  end if;
end$$;

-- =========================================================
-- 6) Server-side rate limiting artifacts (Phase 2 foundation)
-- =========================================================
create table if not exists public.rate_limit_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null, -- intentionally no FK to auth.users
  scope text not null,   -- e.g., 'create-checkout', 'chat-with-concierge'
  created_at timestamptz not null default now()
);
create index if not exists rate_limit_events_user_scope_ts_idx
  on public.rate_limit_events (user_id, scope, created_at desc);

alter table public.rate_limit_events enable row level security;

-- Owner can read own events
do $$
begin
  if not exists (select 1 from pg_policies
                 where schemaname='public' and tablename='rate_limit_events'
                   and policyname='Owner can view own rate limit events') then
    create policy "Owner can view own rate limit events"
    on public.rate_limit_events
    for select
    using (auth.uid() = user_id);
  end if;

  if not exists (select 1 from pg_policies
                 where schemaname='public' and tablename='rate_limit_events'
                   and policyname='Owner can insert rate limit events') then
    create policy "Owner can insert rate limit events"
    on public.rate_limit_events
    for insert
    with check (auth.uid() = user_id);
  end if;

  -- No UPDATE/DELETE policy; end users cannot modify/delete
end$$;

-- =========================================================
-- 7) Security telemetry artifacts (Phase 4 foundation)
-- =========================================================
create table if not exists public.security_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,                 -- nullable for anonymous
  event_type text not null,     -- e.g., 'auth:logout', 'rate_limit:tripped'
  details jsonb,                -- structured, no user content
  severity text not null default 'info', -- 'info' | 'warning' | 'error' | 'critical'
  created_at timestamptz not null default now()
);
create index if not exists security_events_created_at_idx on public.security_events (created_at desc);

alter table public.security_events enable row level security;

-- Admin-only read
do $$
begin
  if not exists (select 1 from pg_policies
                 where schemaname='public' and tablename='security_events'
                   and policyname='Admins can view security events') then
    create policy "Admins can view security events"
    on public.security_events
    for select
    using (public.has_role(auth.uid(), 'admin'));
  end if;

  -- No insert/update/delete policy => only service role bypasses RLS
end$$;

-- =========================================================
-- 8) Biometric feature flag to gate enrollment until safe provider integration (Phase 2)
-- =========================================================
create table if not exists public.app_feature_flags (
  key text primary key,
  enabled boolean not null default false,
  description text,
  updated_at timestamptz not null default now()
);
alter table public.app_feature_flags enable row level security;

-- Admin-only read/write
do $$
begin
  if not exists (select 1 from pg_policies
                 where schemaname='public' and tablename='app_feature_flags'
                   and policyname='Admins can read feature flags') then
    create policy "Admins can read feature flags"
    on public.app_feature_flags
    for select
    using (public.has_role(auth.uid(), 'admin'));
  end if;

  if not exists (select 1 from pg_policies
                 where schemaname='public' and tablename='app_feature_flags'
                   and policyname='Admins can upsert feature flags') then
    create policy "Admins can upsert feature flags"
    on public.app_feature_flags
    for all
    using (public.has_role(auth.uid(), 'admin'))
    with check (public.has_role(auth.uid(), 'admin'));
  end if;
end$$;

-- Initialize biometric gate to disabled by default
insert into public.app_feature_flags (key, enabled, description)
values ('biometric_enrollment_enabled', false, 'Gate biometric enrollment until safe provider integration')
on conflict (key) do update set
  enabled = excluded.enabled,
  description = excluded.description,
  updated_at = now();

-- =========================================================
-- 9) Linter alignment notes handled:
-- - Views use security_invoker
-- - Functions pin search_path
-- - Leaked password protection: UI toggle (cannot be changed via SQL)
-- =========================================================
