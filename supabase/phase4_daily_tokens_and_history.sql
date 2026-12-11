-- Phase 4 Migration: Daily Token Management, Branches, Timestamps, Privacy & Retention
-- Run this inside Supabase Dashboard -> SQL Editor

-- 1. Add timezone, business-day reset time, and data retention policy to businesses
ALTER TABLE businesses
  ADD COLUMN IF NOT EXISTS timezone TEXT NOT NULL DEFAULT 'UTC',
  ADD COLUMN IF NOT EXISTS reset_time TEXT NOT NULL DEFAULT '00:00',
  ADD COLUMN IF NOT EXISTS retention_days INTEGER DEFAULT NULL;

-- 2. Optional branches table for multi-branch businesses
CREATE TABLE IF NOT EXISTS branches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id UUID NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  slug TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (business_id, slug)
);

CREATE INDEX IF NOT EXISTS idx_branches_business_id ON branches(business_id);

-- RLS for branches
REVOKE ALL ON TABLE branches FROM anon, authenticated;
GRANT SELECT ON TABLE branches TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE branches TO authenticated;
GRANT ALL ON TABLE branches TO service_role;

ALTER TABLE branches ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view active branches" ON branches;
CREATE POLICY "Public can view active branches"
  ON branches FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

DROP POLICY IF EXISTS "Owners can manage own branches" ON branches;
CREATE POLICY "Owners can manage own branches"
  ON branches FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM businesses b
      WHERE b.id = branches.business_id AND b.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM businesses b
      WHERE b.id = branches.business_id AND b.owner_id = auth.uid()
    )
  );

-- 3. Add branch_id to queues and tokens, plus business_date and lifecycle timestamps on tokens
ALTER TABLE queues
  ADD COLUMN IF NOT EXISTS branch_id UUID REFERENCES branches(id) ON DELETE SET NULL;

ALTER TABLE tokens
  ADD COLUMN IF NOT EXISTS branch_id UUID REFERENCES branches(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS business_date DATE,
  ADD COLUMN IF NOT EXISTS serving_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS skipped_at TIMESTAMPTZ;

-- 4. Allow anonymous / privacy-first tokens without name or phone
ALTER TABLE tokens
  ALTER COLUMN customer_name DROP NOT NULL,
  ALTER COLUMN phone DROP NOT NULL;

-- Backfill business_date from queues.date for existing tokens
UPDATE tokens t
SET business_date = q.date
FROM queues q
WHERE t.queue_id = q.id
  AND t.business_date IS NULL;

CREATE INDEX IF NOT EXISTS idx_tokens_business_date
  ON tokens(business_id, business_date DESC, token_number ASC);

CREATE INDEX IF NOT EXISTS idx_tokens_branch_date
  ON tokens(branch_id, business_date DESC)
  WHERE branch_id IS NOT NULL;

-- 5. Atomic, concurrency-safe daily token generator RPC
CREATE OR REPLACE FUNCTION generate_daily_token(
  p_business_id UUID,
  p_branch_id UUID DEFAULT NULL,
  p_business_date DATE DEFAULT CURRENT_DATE,
  p_customer_name TEXT DEFAULT NULL,
  p_phone TEXT DEFAULT NULL,
  p_service_type TEXT DEFAULT 'General Service'
)
RETURNS TABLE (
  id UUID,
  queue_id UUID,
  business_id UUID,
  branch_id UUID,
  business_date DATE,
  token_number INTEGER,
  customer_name TEXT,
  service_type TEXT,
  status TEXT,
  created_at TIMESTAMPTZ
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_queue_id UUID;
  v_next_token INTEGER;
BEGIN
  -- Find or create the queue for (business_id, branch_id, business_date)
  SELECT q.id INTO v_queue_id
  FROM queues q
  WHERE q.business_id = p_business_id
    AND q.date = p_business_date
    AND (
      (p_branch_id IS NULL AND q.branch_id IS NULL)
      OR q.branch_id = p_branch_id
    )
  FOR UPDATE;

  IF v_queue_id IS NULL THEN
    INSERT INTO queues (business_id, branch_id, date, current_token, is_open)
    VALUES (p_business_id, p_branch_id, p_business_date, 0, true)
    RETURNING queues.id INTO v_queue_id;

    -- Lock the newly created queue row
    PERFORM 1 FROM queues q WHERE q.id = v_queue_id FOR UPDATE;
  END IF;

  -- Compute next sequential token number for this queue
  SELECT COALESCE(MAX(t.token_number), 0) + 1
  INTO v_next_token
  FROM tokens t
  WHERE t.queue_id = v_queue_id;

  RETURN QUERY
  INSERT INTO tokens (
    queue_id,
    business_id,
    branch_id,
    business_date,
    token_number,
    customer_name,
    phone,
    service_type,
    status
  )
  VALUES (
    v_queue_id,
    p_business_id,
    p_branch_id,
    p_business_date,
    v_next_token,
    NULLIF(TRIM(COALESCE(p_customer_name, '')), ''),
    NULLIF(TRIM(COALESCE(p_phone, '')), ''),
    COALESCE(NULLIF(TRIM(COALESCE(p_service_type, '')), ''), 'General Service'),
    'waiting'
  )
  RETURNING
    tokens.id,
    tokens.queue_id,
    tokens.business_id,
    tokens.branch_id,
    tokens.business_date,
    tokens.token_number,
    tokens.customer_name,
    tokens.service_type,
    tokens.status,
    tokens.created_at;
END;
$$;

REVOKE ALL ON FUNCTION generate_daily_token(UUID, UUID, DATE, TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION generate_daily_token(UUID, UUID, DATE, TEXT, TEXT, TEXT) TO service_role;
