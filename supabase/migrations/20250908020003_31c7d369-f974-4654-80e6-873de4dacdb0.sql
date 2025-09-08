-- 1.1 Extensions (already exists, safe to re-run)
create extension if not exists vector;

-- 1.2 Update usage_counters for weekly/monthly periods
drop table if exists public.usage_counters cascade;

create table if not exists public.usage_counters (
  id bigserial primary key,
  user_id uuid references auth.users(id) on delete cascade,
  period text not null,               -- 'daily'|'weekly'|'monthly'
  period_start date not null,         -- first day of period
  kind text not null,                 -- 'match','request','voice_sec'
  amount int not null,
  created_at timestamptz default now()
);

create unique index if not exists usage_period_ix
on public.usage_counters(user_id, period, period_start, kind);

-- 1.3 Update plan_allowances with new weekly/monthly structure
drop table if exists public.plan_allowances cascade;

create table if not exists public.plan_allowances (
  plan_name text primary key,
  weekly jsonb,                      -- {"match":10,"request":100,"voice_sec":1200}
  monthly jsonb                      -- for PAYG match=1
);

-- Upsert allowances per your new rules
insert into public.plan_allowances(plan_name, weekly, monthly) values
('Free',               '{"match":0,"request":10,"voice_sec":300}', '{"match":0}'),
('Pay-As-You-Go',      '{"match":0,"request":15,"voice_sec":300}', '{"match":1}'), -- 1 guaranteed match/month
('Essential Concierge','{"match":1,"request":60,"voice_sec":600}', null),          -- 1 match/week
('Perfect',            '{"match":5,"request":120,"voice_sec":1200}', null),        -- up to 5/week
('Premium Concierge',  '{"match":10,"request":240,"voice_sec":2400}', null),       -- up to 10/week
('Elite Concierge',    '{"match":1000000,"request":1000000,"voice_sec":1000000}', null)
on conflict (plan_name) do update
set weekly=excluded.weekly, monthly=excluded.monthly;

-- 1.4 Business + bookings + fees (1% or $1 min)
create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact_email text,
  paypal_merchant_id text,           -- optional, if using PPCP/partner flows later
  created_at timestamptz default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null, -- end customer (your user)
  business_id uuid references public.businesses(id),
  title text,
  start_time timestamptz,
  amount_cents int not null,         -- total order value
  currency text default 'USD',
  status text default 'pending',     -- pending|accepted|declined|canceled
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.booking_fees (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid unique references public.bookings(id) on delete cascade,
  fee_cents int not null,
  currency text default 'USD',
  paypal_order_id text,              -- set when we create PayPal order
  paypal_capture_id text,            -- set when captured
  status text default 'pending'      -- pending|created|captured|failed
);

-- Compute fee helper view
create or replace view public.v_booking_fee_preview as
  select
    b.id as booking_id,
    greatest( round(b.amount_cents * 0.01)::int, 100 ) as fee_cents  -- 1% or $1
  from public.bookings b;

-- 1.5 Additional RLS policies
alter table public.businesses enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_fees enable row level security;

-- Public can view active businesses
create policy "businesses_public_read" on public.businesses
  for select using (true);

-- Users can read their own bookings
create policy "user_can_read_own_bookings" on public.bookings
  for select using (user_id = auth.uid());

-- Service role can manage bookings and fees
create policy "service_role_bookings" on public.bookings
  for all using (true);

create policy "service_role_booking_fees" on public.booking_fees
  for all using (true);

-- Business RPC for vector search (simple example)
create or replace function public.search_candidates(
  query_embedding vector(1536),
  max_results int default 20,
  location_filter text default null
)
returns table(
  user_id uuid,
  similarity float,
  reasons text[]
)
language plpgsql
security definer
as $$
begin
  return query
  select
    up.user_id,
    (1 - (up.embedding <=> query_embedding))::float as similarity,
    array['compatibility', 'shared interests']::text[] as reasons
  from public.agent_user_profiles up
  where 
    up.embedding is not null
    and (location_filter is null or up.location ilike '%' || location_filter || '%')
  order by up.embedding <=> query_embedding
  limit max_results;
end;
$$;

-- Sample businesses for testing
insert into public.businesses (name, contact_email) values
('Romantic Restaurant', 'bookings@restaurant.com'),
('Adventure Tours', 'info@adventuretours.com'),
('Spa & Wellness', 'appointments@spatreat.com')
on conflict do nothing;