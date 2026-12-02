-- Phase 1 Migration: Multi-business ownership, dynamic services, and token uniqueness
-- Run this inside Supabase Dashboard -> SQL Editor

-- 1. Add owner_id, services, and menu_or_info_url to businesses table
ALTER TABLE businesses
  ADD COLUMN IF NOT EXISTS owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS services JSONB DEFAULT '["General Service"]'::jsonb,
  ADD COLUMN IF NOT EXISTS menu_or_info_url TEXT;

-- 2. Index on owner_id for fast dashboard lookup
CREATE INDEX IF NOT EXISTS idx_businesses_owner_id ON businesses(owner_id);

-- 3. Prevent duplicate token numbers within the same daily queue
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'tokens_queue_token_unique'
  ) THEN
    ALTER TABLE tokens
      ADD CONSTRAINT tokens_queue_token_unique UNIQUE (queue_id, token_number);
  END IF;
END $$;

-- 4. Seed default services on demo-salon if still using default
UPDATE businesses
SET services = '["Haircut & Styling", "Beard Grooming", "Hair Spa & Wash", "Full Makeover Combo"]'::jsonb
WHERE slug = 'demo-salon'
  AND (services IS NULL OR services = '["General Service"]'::jsonb);

-- 5. Ensure permissions remain active for anon and authenticated roles
GRANT ALL ON TABLE businesses TO anon, authenticated;
GRANT ALL ON TABLE queues TO anon, authenticated;
GRANT ALL ON TABLE tokens TO anon, authenticated;
