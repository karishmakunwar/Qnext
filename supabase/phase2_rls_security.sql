-- Phase 2 Security Migration: Enable RLS, lock down anon access, and scope owner permissions
-- Run this inside Supabase Dashboard -> SQL Editor AFTER setting SUPABASE_SERVICE_ROLE_KEY in .env.local

-- 1. Revoke overly broad table grants from anon and authenticated
REVOKE ALL ON TABLE businesses FROM anon, authenticated;
REVOKE ALL ON TABLE queues FROM anon, authenticated;
REVOKE ALL ON TABLE tokens FROM anon, authenticated;

-- 2. Grant only minimum required privileges (enforced further by RLS policies below)
-- Public (anon) only sees non-sensitive business columns; owner_id/credits_balance stay hidden.
-- NOTE: timezone/reset_time are added in phase4; phase5 re-grants the full column list.
GRANT SELECT (
  id, name, slug, category, avg_wait_mins, services,
  menu_or_info_url, is_active, created_at
) ON TABLE businesses TO anon;
GRANT SELECT ON TABLE businesses TO authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE businesses TO authenticated;

GRANT SELECT ON TABLE queues TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE queues TO authenticated;

-- Tokens contain customer PII (phone, customer_name): anon has ZERO direct table access.
-- Public token creation & status lookup happen through Next.js server API routes using service_role.
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE tokens TO authenticated;

-- Ensure server-only service_role retains full access for API routes
GRANT ALL ON TABLE businesses TO service_role;
GRANT ALL ON TABLE queues TO service_role;
GRANT ALL ON TABLE tokens TO service_role;

-- 3. Enable Row Level Security on all tables
ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE queues ENABLE ROW LEVEL SECURITY;
ALTER TABLE tokens ENABLE ROW LEVEL SECURITY;

-- 4. Businesses policies
DROP POLICY IF EXISTS "Public can view active businesses" ON businesses;
DROP POLICY IF EXISTS "Anon can view active businesses" ON businesses;
DROP POLICY IF EXISTS "Authenticated can view businesses" ON businesses;

CREATE POLICY "Anon can view active businesses"
  ON businesses FOR SELECT
  TO anon
  USING (is_active = true);

CREATE POLICY "Authenticated can view businesses"
  ON businesses FOR SELECT
  TO authenticated
  USING (is_active = true OR auth.uid() = owner_id);

DROP POLICY IF EXISTS "Owners can insert own business" ON businesses;
CREATE POLICY "Owners can insert own business"
  ON businesses FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Owners can update own business" ON businesses;
CREATE POLICY "Owners can update own business"
  ON businesses FOR UPDATE
  TO authenticated
  USING (auth.uid() = owner_id)
  WITH CHECK (auth.uid() = owner_id);

DROP POLICY IF EXISTS "Owners can delete own business" ON businesses;
CREATE POLICY "Owners can delete own business"
  ON businesses FOR DELETE
  TO authenticated
  USING (auth.uid() = owner_id);

-- 5. Queues policies
DROP POLICY IF EXISTS "Public can view queues" ON queues;
CREATE POLICY "Public can view queues"
  ON queues FOR SELECT
  TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM businesses b
      WHERE b.id = queues.business_id AND b.is_active = true
    )
  );

DROP POLICY IF EXISTS "Owners can manage own queues" ON queues;
CREATE POLICY "Owners can manage own queues"
  ON queues FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM businesses b
      WHERE b.id = queues.business_id AND b.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM businesses b
      WHERE b.id = queues.business_id AND b.owner_id = auth.uid()
    )
  );

-- 6. Tokens policies (PII protection)
DROP POLICY IF EXISTS "Owners can manage own tokens" ON tokens;
CREATE POLICY "Owners can manage own tokens"
  ON tokens FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM businesses b
      WHERE b.id = tokens.business_id AND b.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM businesses b
      WHERE b.id = tokens.business_id AND b.owner_id = auth.uid()
    )
    -- The queue must belong to the same business (prevents cross-tenant rows).
    -- phase5 adds the branch ownership check once the branches table exists.
    AND (
      tokens.queue_id IS NULL
      OR EXISTS (
        SELECT 1 FROM queues q
        WHERE q.id = tokens.queue_id AND q.business_id = tokens.business_id
      )
    )
  );
