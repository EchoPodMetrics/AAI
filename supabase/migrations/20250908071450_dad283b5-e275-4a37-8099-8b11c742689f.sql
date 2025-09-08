-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Create plan_tier enum
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'plan_tier') THEN
    CREATE TYPE plan_tier AS ENUM ('free','base5','essential19','perfect29','premium49','elite199','payg');
  END IF;
END $$;

-- Add plan column to user_subscriptions
ALTER TABLE user_subscriptions ADD COLUMN IF NOT EXISTS plan plan_tier;