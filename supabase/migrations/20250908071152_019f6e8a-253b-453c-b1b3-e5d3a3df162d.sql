-- Phase 1: Database Foundation

-- 0) Ensure pgvector extension
create extension if not exists vector;

-- 1.1 user_profiles with embedding
create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  gender text,
  location text,
  bio text,
  interests text[],
  traits jsonb default '{}'::jsonb,
  looking_for jsonb default '{}'::jsonb,
  embedding vector(1536),
  updated_at timestamptz not null default now()
);

-- IVFFLAT index for vector similarity
create index if not exists idx_user_profiles_embedding
  on public.user_profiles using ivfflat (embedding vector_cosine_ops) with (lists = 100);

-- RLS for user_profiles
alter table public.user_profiles enable row level security;
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'user_profiles' AND policyname = 'owner can read/write own profile'
  ) THEN
    CREATE POLICY "owner can read/write own profile"
    ON public.user_profiles FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

-- Auto-update updated_at
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'user_profiles_updated_at'
  ) THEN
    CREATE TRIGGER user_profiles_updated_at
    BEFORE UPDATE ON public.user_profiles
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;

-- 1.2 ai_personas table for AI candidates
create table if not exists public.ai_personas (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  gender text,
  location text,
  bio text,
  archetype text,
  traits jsonb default '{}'::jsonb,
  interests text[],
  is_active boolean default true,
  embedding vector(1536),
  created_at timestamptz default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_ai_personas_embedding
  on public.ai_personas using ivfflat (embedding vector_cosine_ops) with (lists = 100);

-- RLS: public can view only active personas
alter table public.ai_personas enable row level security;
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'ai_personas' AND policyname = 'Public can view active personas'
  ) THEN
    CREATE POLICY "Public can view active personas"
    ON public.ai_personas FOR SELECT
    USING (is_active = true);
  END IF;
END $$;

-- Auto-update updated_at
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'ai_personas_updated_at'
  ) THEN
    CREATE TRIGGER ai_personas_updated_at
    BEFORE UPDATE ON public.ai_personas
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;

-- 1.3 candidate_type enum & user_matches table
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'candidate_type' AND n.nspname = 'public'
  ) THEN
    CREATE TYPE public.candidate_type AS ENUM ('user', 'persona');
  END IF;
END $$;

create table if not exists public.user_matches (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  candidate_type public.candidate_type not null,
  candidate_id uuid not null,
  score numeric not null,
  reason text,
  allocated_at timestamptz default now(),
  expires_at timestamptz,
  consumed boolean default false
);

create index if not exists idx_user_matches_user on public.user_matches(user_id);

alter table public.user_matches enable row level security;
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'user_matches' AND policyname = 'owner see matches'
  ) THEN
    CREATE POLICY "owner see matches"
    ON public.user_matches FOR SELECT
    USING (auth.uid() = user_id);
  END IF;
END $$;

-- 1.4 plan_tier enum & plan_limits table
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'plan_tier' AND n.nspname = 'public'
  ) THEN
    CREATE TYPE public.plan_tier AS ENUM ('free','base5','essential19','perfect29','premium49','elite199','payg');
  END IF;
END $$;

create table if not exists public.plan_limits (
  plan public.plan_tier primary key,
  weekly_matches_max int default 0,
  monthly_matches_max int default 0,
  weekly_request_quota int default 0,
  payg_price_cents int default 100,
  notes text
);

insert into public.plan_limits(plan,weekly_matches_max,monthly_matches_max,weekly_request_quota,payg_price_cents,notes) values
('free',        0, 1,  1, 100, '1 match/month, 1 concierge req/mo'),
('base5',       0, 1,  1, 100, '$5 base: 1 free req then $1 PAYG'),
('essential19', 1, 0,  7, 100, '1 match/week'),
('perfect29',   5, 0, 10, 100, 'up to 5 matches/week'),
('premium49',  10, 0, 20, 100, 'up to 10 matches/week'),
('elite199',   14, 0, 40, 100, 'unlimited practical cap; set 14/weekly start'),
('payg',        0, 0,  0, 100, 'per-request only')
on conflict (plan) do update set
  weekly_matches_max = excluded.weekly_matches_max,
  monthly_matches_max = excluded.monthly_matches_max,
  weekly_request_quota = excluded.weekly_request_quota,
  payg_price_cents = excluded.payg_price_cents,
  notes = excluded.notes;

-- Add columns to user_subscriptions if it exists
alter table if exists public.user_subscriptions
  add column if not exists plan public.plan_tier,
  add column if not exists status text,
  add column if not exists current_period_end timestamptz;

-- Wallet to track free credits
create table if not exists public.user_wallet (
  user_id uuid primary key references auth.users(id) on delete cascade,
  free_request_credits int default 0,
  updated_at timestamptz not null default now()
);

alter table public.user_wallet enable row level security;
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'user_wallet' AND policyname = 'owner wallet access'
  ) THEN
    CREATE POLICY "owner wallet access"
    ON public.user_wallet FOR ALL
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger WHERE tgname = 'user_wallet_updated_at'
  ) THEN
    CREATE TRIGGER user_wallet_updated_at
    BEFORE UPDATE ON public.user_wallet
    FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
  END IF;
END $$;

-- Ledger of paid/free debits
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_type t JOIN pg_namespace n ON n.oid = t.typnamespace
    WHERE t.typname = 'request_kind' AND n.nspname = 'public'
  ) THEN
    CREATE TYPE public.request_kind AS ENUM ('match','concierge','booking_fee');
  END IF;
END $$;

create table if not exists public.request_ledger (
  id bigserial primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  kind public.request_kind not null,
  unit_price_cents int not null,
  currency text default 'USD',
  provider text default 'paypal',
  provider_ref text,
  status text default 'succeeded',
  created_at timestamptz default now()
);

alter table public.request_ledger enable row level security;
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'request_ledger' AND policyname = 'owner can view ledger'
  ) THEN
    CREATE POLICY "owner can view ledger"
    ON public.request_ledger FOR SELECT
    USING (auth.uid() = user_id);
  END IF;
END $$;

-- 1.5 Business bookings (1% or $1 min fee)
create table if not exists public.business_bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  business_name text not null,
  booking_amount_cents int not null,
  fee_cents int not null,
  currency text default 'USD',
  status text default 'pending',
  provider text default 'paypal',
  provider_ref text,
  created_at timestamptz default now()
);

alter table public.business_bookings enable row level security;
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'business_bookings' AND policyname = 'owner can view bookings'
  ) THEN
    CREATE POLICY "owner can view bookings"
    ON public.business_bookings FOR SELECT
    USING (auth.uid() = user_id);
  END IF;
END $$;