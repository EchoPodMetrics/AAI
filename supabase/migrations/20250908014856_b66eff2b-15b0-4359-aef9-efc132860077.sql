-- 1) Enable pgvector for semantic matching
create extension if not exists vector;

-- 2) User profile & preferences (for matching)
create table if not exists public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  age int,
  gender text,
  location text,
  interests text[],                 -- e.g. ['hiking','art']
  bio text,
  embedding vector(1536),           -- store profile embedding (OpenAI or similar)
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 3) Personas catalog
create table if not exists public.personas (
  id uuid primary key default gen_random_uuid(),
  slug text unique,                 -- 'coach','concierge','matcher'
  name text,
  description text,
  is_active boolean default true,
  capabilities jsonb default '{}'   -- e.g. {"can_match":true,"can_intro":true}
);

-- 4) Agent tasks (top-level user commands)
create table if not exists public.agent_tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  persona_id uuid references public.personas(id),
  input_text text,
  input_audio_seconds int default 0,
  status text default 'queued',     -- queued|running|succeeded|failed|canceled
  result_summary text,
  error_message text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 5) Task steps (audit trail)
create table if not exists public.agent_task_steps (
  id uuid primary key default gen_random_uuid(),
  task_id uuid references public.agent_tasks(id) on delete cascade,
  step_no int,
  label text,                       -- 'search','rank','draft_intro','send_message'
  status text default 'queued',
  payload jsonb,                    -- inputs/outputs for the step
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 6) Matches found for user (from an agent task)
create table if not exists public.user_matches (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  task_id uuid references public.agent_tasks(id) on delete cascade,
  candidate_user_id uuid,           -- could be from your own pool
  candidate_external_id text,       -- or external source id
  score numeric,                    -- similarity score
  reasons text[],
  created_at timestamptz default now()
);

-- 7) Usage metering
create table if not exists public.usage_counters (
  id bigserial primary key,
  user_id uuid references auth.users(id) on delete cascade,
  date_bucket date default current_date,
  kind text,                        -- 'ai_action','match_search','voice_sec'
  amount int,                       -- units used in this event
  created_at timestamptz default now()
);

-- 8) Wallet for PAYG (optional)
create table if not exists public.wallets (
  user_id uuid primary key references auth.users(id) on delete cascade,
  balance_cents int default 0,
  updated_at timestamptz default now()
);

-- 9) Plan allowances (mirror your pricing)
create table if not exists public.plan_allowances (
  plan_name text primary key,
  daily jsonb,                      -- {"ai_action":100,"match_search":10,"voice_sec":600}
  weekly jsonb,                     -- optional weekly caps
  monthly jsonb                     -- optional monthly caps
);

-- 10) Security policies
alter table public.user_profiles enable row level security;
alter table public.personas enable row level security;
alter table public.agent_tasks enable row level security;
alter table public.agent_task_steps enable row level security;
alter table public.user_matches enable row level security;
alter table public.usage_counters enable row level security;
alter table public.wallets enable row level security;
alter table public.plan_allowances enable row level security;

-- Policies for personas (public read)
create policy "personas_public_read" on public.personas
  for select using (is_active = true);

-- Policies for user profiles (own profile)
create policy "own_profile_select" on public.user_profiles
  for select using (auth.uid() = user_id);

create policy "own_profile_insert" on public.user_profiles
  for insert with check (auth.uid() = user_id);

create policy "own_profile_update" on public.user_profiles
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Policies for agent tasks (own tasks)
create policy "own_tasks_select" on public.agent_tasks
  for select using (auth.uid() = user_id);

create policy "own_tasks_insert" on public.agent_tasks
  for insert with check (auth.uid() = user_id);

create policy "own_tasks_update" on public.agent_tasks
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Policies for task steps (own task steps)
create policy "own_task_steps_select" on public.agent_task_steps
  for select using (
    exists(select 1 from public.agent_tasks t where t.id = task_id and t.user_id = auth.uid())
  );

-- Policies for matches (own matches)
create policy "own_matches_select" on public.user_matches
  for select using (auth.uid() = user_id);

-- Policies for usage counters (own usage)
create policy "own_usage_select" on public.usage_counters
  for select using (auth.uid() = user_id);

create policy "own_usage_insert" on public.usage_counters
  for insert with check (auth.uid() = user_id);

-- Policies for wallets (own wallet)
create policy "own_wallet_select" on public.wallets
  for select using (auth.uid() = user_id);

create policy "own_wallet_insert" on public.wallets
  for insert with check (auth.uid() = user_id);

create policy "own_wallet_update" on public.wallets
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Policies for plan allowances (public read)
create policy "plan_allowances_public_read" on public.plan_allowances
  for select using (true);

-- Insert default personas
insert into public.personas (slug, name, description, capabilities) values
('coach', 'Dating Coach', 'Your personal dating advisor who helps with conversation tips and dating strategies', '{"can_advise":true,"can_analyze":true}'),
('matcher', 'Smart Matcher', 'AI-powered matching agent that finds compatible people based on your preferences', '{"can_match":true,"can_search":true,"can_rank":true}'),
('concierge', 'Date Concierge', 'Your dating concierge who helps plan dates and manage your dating calendar', '{"can_plan":true,"can_schedule":true,"can_intro":true}')
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  capabilities = excluded.capabilities;

-- Insert plan allowances
insert into public.plan_allowances (plan_name, daily) values
('Essential Concierge', '{"ai_action":100,"match_search":10,"voice_sec":600}'),
('Perfect', '{"ai_action":200,"match_search":20,"voice_sec":1200}'),
('Premium Concierge', '{"ai_action":500,"match_search":50,"voice_sec":2400}'),
('Elite Concierge', '{"ai_action":1000000,"match_search":1000000,"voice_sec":1000000}')
on conflict (plan_name) do update set daily = excluded.daily;

-- Create function to update profile embedding when profile changes
create or replace function public.update_profile_embedding()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Call edge function to compute embedding (async)
  -- This would be handled by the edge function later
  return new;
end;
$$;

-- Trigger to update embeddings on profile changes
create trigger update_profile_embedding_trigger
  after insert or update on public.user_profiles
  for each row execute function public.update_profile_embedding();