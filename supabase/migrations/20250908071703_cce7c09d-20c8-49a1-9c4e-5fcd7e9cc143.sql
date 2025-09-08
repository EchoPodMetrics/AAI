-- Phase 1 DB Foundation (conflict-safe)

-- Ensure pgvector
CREATE EXTENSION IF NOT EXISTS vector;

-- Enums
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'plan_tier') THEN
    CREATE TYPE plan_tier AS ENUM ('free','base5','essential19','perfect29','premium49','elite199','payg');
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'candidate_type') THEN
    CREATE TYPE candidate_type AS ENUM ('user','persona');
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'request_kind') THEN
    CREATE TYPE request_kind AS ENUM ('match','concierge','booking_fee');
  END IF;
END $$;

-- Tables (new, non-conflicting names)
CREATE TABLE IF NOT EXISTS user_profiles (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text,
  gender text,
  location text,
  bio text,
  interests text[],
  traits jsonb DEFAULT '{}'::jsonb,
  looking_for jsonb DEFAULT '{}'::jsonb,
  embedding vector(1536),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ai_personas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  gender text,
  location text,
  bio text,
  archetype text,
  traits jsonb DEFAULT '{}'::jsonb,
  interests text[],
  is_active boolean DEFAULT true,
  embedding vector(1536),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Use a fresh table name to avoid existing user_matches conflicts
CREATE TABLE IF NOT EXISTS user_match_allocations (
  id bigserial PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  candidate_type candidate_type NOT NULL,
  candidate_id uuid NOT NULL,
  score numeric NOT NULL,
  reason text,
  allocated_at timestamptz DEFAULT now(),
  expires_at timestamptz,
  consumed boolean DEFAULT false
);

CREATE TABLE IF NOT EXISTS plan_limits (
  plan plan_tier PRIMARY KEY,
  weekly_matches_max int DEFAULT 0,
  monthly_matches_max int DEFAULT 0,
  weekly_request_quota int DEFAULT 0,
  payg_price_cents int DEFAULT 100,
  notes text
);

CREATE TABLE IF NOT EXISTS user_wallet (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  free_request_credits int DEFAULT 0,
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS request_ledger (
  id bigserial PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kind request_kind NOT NULL,
  unit_price_cents int NOT NULL,
  currency text DEFAULT 'USD',
  provider text DEFAULT 'paypal',
  provider_ref text,
  status text DEFAULT 'succeeded',
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS business_bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  business_name text NOT NULL,
  booking_amount_cents int NOT NULL,
  fee_cents int NOT NULL,
  currency text DEFAULT 'USD',
  status text DEFAULT 'pending',
  provider text DEFAULT 'paypal',
  provider_ref text,
  created_at timestamptz DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_user_profiles_embedding 
  ON user_profiles USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
CREATE INDEX IF NOT EXISTS idx_ai_personas_embedding 
  ON ai_personas USING ivfflat (embedding vector_cosine_ops) WITH (lists = 100);
CREATE INDEX IF NOT EXISTS idx_user_match_allocations_user ON user_match_allocations(user_id);

-- RLS enable
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_personas ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_match_allocations ENABLE ROW LEVEL SECURITY;
ALTER TABLE plan_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_wallet ENABLE ROW LEVEL SECURITY;
ALTER TABLE request_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE business_bookings ENABLE ROW LEVEL SECURITY;

-- Policies
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='user_profiles' AND policyname='owner rw profile'
  ) THEN
    CREATE POLICY "owner rw profile" ON user_profiles FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='ai_personas' AND policyname='public view active personas'
  ) THEN
    CREATE POLICY "public view active personas" ON ai_personas FOR SELECT USING (is_active = true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='user_match_allocations' AND policyname='owner see allocations'
  ) THEN
    CREATE POLICY "owner see allocations" ON user_match_allocations FOR SELECT USING (auth.uid() = user_id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='plan_limits' AND policyname='public view plan limits'
  ) THEN
    CREATE POLICY "public view plan limits" ON plan_limits FOR SELECT USING (true);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='user_wallet' AND policyname='owner wallet'
  ) THEN
    CREATE POLICY "owner wallet" ON user_wallet FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='request_ledger' AND policyname='owner view ledger'
  ) THEN
    CREATE POLICY "owner view ledger" ON request_ledger FOR SELECT USING (auth.uid() = user_id);
  END IF;
END $$;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='business_bookings' AND policyname='owner view bookings'
  ) THEN
    CREATE POLICY "owner view bookings" ON business_bookings FOR SELECT USING (auth.uid() = user_id);
  END IF;
END $$;

-- Seed plan limits
INSERT INTO plan_limits(plan,weekly_matches_max,monthly_matches_max,weekly_request_quota,payg_price_cents,notes) VALUES
('free',        0, 1,  1, 100, '1 match/month, 1 concierge req/mo'),
('base5',       0, 1,  1, 100, '$5 base: 1 free req then $1 PAYG'),
('essential19', 1, 0,  7, 100, '1 match/week'),
('perfect29',   5, 0, 10, 100, 'up to 5 matches/week'),
('premium49',  10, 0, 20, 100, 'up to 10 matches/week'),
('elite199',   14, 0, 40, 100, 'unlimited practical cap; set 14/weekly start'),
('payg',        0, 0,  0, 100, 'per-request only')
ON CONFLICT (plan) DO UPDATE SET
  weekly_matches_max = EXCLUDED.weekly_matches_max,
  monthly_matches_max = EXCLUDED.monthly_matches_max,
  weekly_request_quota = EXCLUDED.weekly_request_quota,
  payg_price_cents = EXCLUDED.payg_price_cents,
  notes = EXCLUDED.notes;